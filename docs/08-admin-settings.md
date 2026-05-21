# Admin — Configuración de plantilla

Ruta: **`/admin/settings`** (solo rol `admin`).

## Arquitectura híbrida

```
lib/site-config.ts     → defaults (siempre)
lib/business-presets.ts → módulos/campos por business.type
public.site_settings   → overrides opcionales (una fila)
         ↓
getResolvedSiteConfig()  → merge al leer
saveSiteSettings()       → insert/update (Fase 6B.2)
resetSiteSettings()      → elimina fila → modo archivo (Fase 7A)
```

| Origen | Cuándo |
|--------|--------|
| **file** | No hay fila en `site_settings` |
| **database** | Existe fila; columnas no nulas reemplazan archivo |

Tras guardar, se revalidan `/`, `/admin/settings`, login, registro y dashboard.

### Runtime (Fase 6C)

| Área | Fuente |
|------|--------|
| **Metadata** | `getRuntimeSiteBranding()` |
| **Branding** (logo, slogan, hero, auth) | `getRuntimeSiteBranding()` + `SiteBrandingProvider` |
| **Sidebar** (label de Servicios/Platillos/Productos) | `getRuntimeBusinessState()` → `privateNavItems` |
| **`/items`** (títulos, formulario, listado, campos) | `getRuntimeBusinessState()` → props a client components |
| **`/dashboard`** (resumen, métricas, CTAs) | `getRuntimeBusinessState()` + `getRuntimeSiteBranding()` |
| **`lib/routes` hrefs** | Síncrono (`/items`, `/dashboard`, …) |
| **`lib/modules` / `lib/module-fields` exports** | Síncrono (compatibilidad, Server Actions, imports legacy) |

```ts
// Server Components
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { getRuntimeBusinessState } from "@/lib/runtime-business";

// Client (branding)
import { useRuntimeSiteBranding } from "@/components/layout/site-branding-provider";

// Client (items) — recibe props del servidor
<ItemForm itemsModule={...} moduleFields={...} />
```

**Config síncrona:** `lib/site`, `lib/modules`, `lib/module-fields`, `lib/routes` — solo archivos.

**Config runtime:** lectura híbrida DB + archivos + preset vía `getResolvedSiteConfig()`.

## Vista previa antes de guardar (Fase 7B)

Al editar el formulario, el panel **Vista previa** (columna derecha en pantallas grandes) muestra en tiempo real:

- Comparación **Actual** vs **Vista previa** (general, negocio, branding)
- Menú lateral, módulo `items` y preset resultante
- Lista de campos del formulario `/items`

El cálculo es **local** con `buildPreviewBusinessState()` (`lib/site-settings-preview.ts`) y presets — **no** llama a Supabase. La app en producción no cambia hasta **Guardar configuración**.

| Preview | Persistencia |
|---------|----------------|
| Panel «Vista previa» + advertencias inline | Server Action `saveSiteSettings` |
| `detectImportantSettingsChanges()` | Escribe en `public.site_settings` |
| No revalida rutas | Revalida `/`, `/dashboard`, `/items`, etc. |

## Confirmación inteligente (Fase 7C)

Antes de guardar, se comparan **configuración actual** (runtime) y **draft** del formulario con `detectImportantSettingsChanges()` (`lib/site-settings-important-changes.ts`).

### Cambios importantes

| Tipo | Campos | Comportamiento |
|------|--------|----------------|
| **Tipo de negocio** | `business_type` | Advertencia inline + modal al guardar |
| **Branding principal** | `app_name`, `logo_text`, `slogan` | Modal al guardar (sin advertencia de preset) |
| **Otros** | descripción, URL, nombre negocio, etc. | Guardado directo, sin modal |

Si cambia `business_type` (ej. `beauty_salon` → `restaurant`), aparece un bloque de aviso:

> Cambiar el tipo de negocio actualizará automáticamente: menú lateral, dashboard, módulo principal, formularios, placeholders, labels visuales.

Al pulsar **Guardar configuración** con cambios importantes:

1. Se abre un diálogo con el impacto estimado.
2. **Cancelar** — no guarda; el draft sigue editable.
3. **Continuar y guardar** — ejecuta `saveSiteSettings` como antes.

Sin rollback, versionado ni historial: solo confirmación visual previa.

## Pestañas de configuración (Fase 7D)

`/admin/settings` organiza el panel en **5 pestañas** (un solo formulario; los campos permanecen montados al cambiar de tab):

| Pestaña | Contenido |
|---------|-----------|
| **General** | `app_name`, `app_short_name`, `app_description`, `app_url` |
| **Negocio** | `business_type`, `business_name`, `business_category` + aviso de impacto (7C) |
| **Branding** | `logo_text`, `slogan` + vista previa visual básica |
| **Presets** | Preset resultante, módulo items, campos runtime, catálogo de presets |
| **Avanzado** | Origen file/database, overrides DB, reset a archivos, notas técnicas |

**Vista previa lateral** (pantallas `xl+`): comparación Actual vs draft (7B), visible en todas las pestañas. En móvil, el panel aparece debajo del formulario.

**Futuras extensiones** (placeholder en Avanzado): colores, logo upload, redes, SEO, contacto/WhatsApp.

Componentes: `components/ui/tabs.tsx`, `site-settings-editor.tsx`, `site-settings-presets-tab.tsx`, `site-settings-advanced-tab.tsx`, `site-settings-branding-preview.tsx`.

## Editar configuración (Fase 6B.2)

1. Entra como **admin** → **Configuración** en el sidebar.
2. Completa las pestañas que necesites.
3. **Guardar configuración** → Server Action `saveSiteSettings`.

### Campos editables

| Sección | Campos DB |
|---------|-----------|
| General | `app_name`*, `app_short_name`, `app_description`, `app_url` |
| Negocio | `business_type`*, `business_name`, `business_category` |
| Branding | `logo_text`, `slogan` |

\* Obligatorios en el formulario.

### Validaciones

- `app_name` y `business_type` requeridos.
- `business_type` debe ser uno de: `beauty_salon`, `restaurant`, `ecommerce`, `diary`, `music_group`, `admin_system`.
- `app_url` opcional; si se envía, debe ser URL `http://` o `https://`.
- Textos vacíos se guardan como `null` (fallback a archivos al leer).

### Resetear un valor (usar fallback de archivos por campo)

Deja el campo **vacío** en el formulario y guarda. En DB quedará `null` y al leer se usará `lib/site-config.ts` o el preset para ese campo.

### Restaurar configuración de archivo (Fase 7A)

En **Configuración persistida**, si el origen es `database`, usa **Restaurar configuración de archivo**.

- Server Action: `resetSiteSettings()` (solo admin).
- Elimina la fila en `public.site_settings`.
- Revalida `/`, `/dashboard`, `/items`, `/admin/settings`.
- Tras el reset: origen `file`, branding/menú/dashboard según `lib/site-config.ts` + preset de archivo.

Alternativa manual en SQL:

```sql
delete from public.site_settings;
```

### Primera vez

Si no existe fila, el guardado hace **INSERT** con `singleton_key = 1`. Si ya existe, **UPDATE** de la misma fila.

### SQL y permisos

Ejecuta **`supabase/site-settings.sql`** si aún no lo hiciste.

- SELECT: público (anon + authenticated).
- INSERT/UPDATE/DELETE: solo `profiles.role = 'admin'` (RLS + `public.is_admin()`).

## Protección

- Página: `requireAdmin()`.
- Action: comprueba `isAdmin(profile.role)`; usuarios `user` reciben error sin escribir en DB.

## Archivos

| Archivo | Rol |
|---------|-----|
| `app/(app)/admin/settings/actions.ts` | `saveSiteSettings` |
| `lib/site-settings-form.ts` | Parseo y validación |
| `lib/site-settings.ts` | Lectura y merge |
| `lib/site-settings-preview.ts` | Preview local (`buildPreviewBusinessState`) |
| `lib/site-settings-important-changes.ts` | Detección de cambios importantes |
| `components/ui/tabs.tsx` | UI de pestañas |
| `components/admin/site-settings-editor.tsx` | Formulario por tabs + preview + confirmación |
| `components/admin/site-settings-presets-tab.tsx` | Pestaña Presets |
| `components/admin/site-settings-advanced-tab.tsx` | Pestaña Avanzado |
| `components/admin/site-settings-branding-preview.tsx` | Mini preview en Branding |
| `components/admin/site-settings-impact-warning.tsx` | Aviso en pestaña Negocio |
| `components/admin/site-settings-save-confirm.tsx` | Modal antes de guardar |
| `components/admin/site-settings-reset.tsx` | Restaurar a archivos (Avanzado) |

## Dashboard runtime (6C.3)

`/dashboard` muestra:

- Título: `dashboardTitle` + descripción «Resumen de {platillos|servicios|…}»
- Bienvenida con `appName`, slogan y texto según `itemsModule.label`
- Métricas: total y activos con labels runtime
- CTAs: «Ver platillos», «Crear platillo», etc. → `/items`

Helper: `buildDashboardCopyFromRuntime()` en `lib/dashboard-runtime.ts`.

## Próxima fase

Runtime en perfil y resto de pantallas; widgets y analytics avanzados.
