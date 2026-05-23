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
| **Catálogo de módulos** (11A) | `getRuntimeBusinessState()` → `availableModules`, `defaultEnabledModules` |
| **Módulos activos** (11B) | Columna `enabled_modules`; pestaña **Módulos**; `resolvedEnabledModules` |
| **Navegación dinámica** (11C) | Sidebar y dashboard según módulos activos |
| **Module guards** (11D) | `requireEnabledModule()` en páginas; 403 en export; redirect con aviso |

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
- **Módulos activos** (11B–11C): lista en preview; tras guardar, menú y dashboard reflejan la selección

El cálculo es **local** con `buildPreviewBusinessState()` (`lib/site-settings-preview.ts`) y presets — **no** llama a Supabase. La app en producción no cambia hasta **Guardar configuración**.

## Pestaña Módulos (Fases 11B–11C)

Ruta: **`/admin/settings`** → pestaña **Módulos**.

| Comportamiento | Detalle |
|----------------|---------|
| Persistencia | `site_settings.enabled_modules` (`text[]`, ver `016-enabled-modules.sql`) |
| Fallback | `NULL` en DB → defaults del preset + `required` |
| Obligatorios | `items`, `settings` — no desactivables |
| Próximamente | `branches` — visible, no activable |
| Runtime | `getRuntimeBusinessState().resolvedEnabledModules` |
| Sidebar / dashboard | Ocultan módulos desactivados (11C) |
| Rutas / export | Bloqueadas con guards SSR (11D) |

Ver [13-modulos-y-arquitectura.md](./13-modulos-y-arquitectura.md).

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

`/admin/settings` organiza el panel en **6 pestañas** (un solo formulario; los campos permanecen montados al cambiar de tab):

| Pestaña | Contenido |
|---------|-----------|
| **General** | `app_name`, `app_short_name`, `app_description`, `app_url` |
| **Negocio** | `business_type`, `business_name`, `business_category` + aviso de impacto (7C) |
| **Branding** | `logo_text`, `slogan`, `accent_color` + vista previa visual (8A) |
| **Módulos** | Activar/desactivar módulos (`enabled_modules`, 11B–11C) |
| **Presets** | Preset resultante, módulo items, campos runtime, catálogo de presets |
| **Avanzado** | Origen file/database, overrides DB, reset a archivos, notas técnicas |

**Vista previa lateral** (pantallas `xl+`): comparación Actual vs draft (7B), visible en todas las pestañas. En móvil, el panel aparece debajo del formulario.

**Futuras extensiones** (placeholder en Avanzado): theme builder, logo upload, redes, SEO, contacto/WhatsApp.

## Color de acento (Fase 8A)

Columna `accent_color` en `public.site_settings` (migración: `supabase/005-site-settings-accent-color.sql`).

### Resolución

```
DB accent_color (si válido)
  ↓
preset según business.type (beauty_salon #ec4899, restaurant #f97316, ecommerce #3b82f6)
  ↓
fallback #ec4899
```

Helper: `lib/accent-color.ts` — usado en `getResolvedSiteConfig()`, preview local y `getRuntimeSiteBranding()`.

### UI

- Pestaña **Branding**: selector `type="color"` + input HEX + muestra de badge/botón.
- Preview lateral y confirmación (7C) incluyen `accent_color`.
- Campo vacío al guardar → `null` en DB → color del preset activo.

### Runtime visual

Sin Tailwind dinámico: `style={{ backgroundColor }}` y variable CSS `--site-accent-color` en `SiteBrandingProvider`.

Aplicado inicialmente en: badge del header público, botones principales de login/registro, previews de admin.

## Acento en la app (Fase 8B)

Componentes reutilizables en `components/branding/brand-accent.tsx`:

| Componente | Uso |
|------------|-----|
| `AccentButton` | Submit / acciones principales (CRUD, auth) |
| `AccentButtonLink` | CTA con enlace (dashboard, home) |
| `AccentLink` | Links destacados |
| `AccentBadge` | Estados activos / resúmenes (`solid`, `soft`) |
| `AccentNavLink` | Sidebar — item activo + hover |
| `useAccentColor()` | Lee `accentColor` del `SiteBrandingProvider` |

Helpers en `lib/accent-styles.ts`: `getContrastTextColor()`, `getAccentButtonStyle()`, variables `--site-accent-muted`, `--site-accent-hover`.

**Dónde se aplica:** dashboard (CTAs, métrica activa), `/items` (crear/editar, badge activo), sidebar, home pública, header auth, login/registro/recuperar contraseña.

**Limitaciones:** no hay theme builder ni clases Tailwind dinámicas (`bg-${color}`); solo estilos inline y CSS variables.

## Logo textual (Fase 8C.1)

Componente `BrandLogo` (`components/branding/brand-logo.tsx`) — avatar con inicial automática y color de acento.

| Prop | Descripción |
|------|-------------|
| `logoText` / `appName` | Fuente de la inicial (`getBrandInitial`) |
| `accentColor` | Fondo del círculo (runtime o explícito en preview) |
| `size` | `sm` \| `md` \| `lg` |
| `variant` | `compact` (solo círculo) \| `full` (círculo + texto) |
| `shape` | `circle` \| `rounded` |
| `logoImageUrl` | Reservado 8C.2 (imagen → inicial → texto) |

**Dónde se usa:** sidebar, header, home, auth, dashboard, preview admin.

Sin uploads ni Storage en esta fase.

## Logo por URL (Fase 8C.2A)

Columna `logo_image_url` en `public.site_settings` (migración: `supabase/006-site-settings-logo-image-url.sql`).

| Origen | Comportamiento |
|--------|----------------|
| **URL en formulario** | Pega `https://…` en pestaña Branding → Guardar |
| **Vacío** | `null` en DB → `BrandLogo` muestra inicial + acento |
| **URL inválida o rota** | Validación al guardar; en UI `onError` → fallback a inicial |

**Fallback visual:** `logo_image_url` válida → imagen → inicial → texto (`logoText`).

**Preview:** reacciona al draft sin guardar. **Runtime:** `getRuntimeSiteBranding().logoImageUrl`.

### Upload a Storage (Fase 8C.2B)

Bucket existente **`branding`** (público, 2 MB, `image/*`).

| Paso | Qué ocurre |
|------|------------|
| 1 | Admin elige archivo en pestaña Branding |
| 2 | `uploadBrandLogo()` → Supabase Storage (sesión admin, sin service role) |
| 3 | URL pública en `logo_image_url` del draft |
| 4 | **Guardar configuración** → persiste en `site_settings` |

Helpers: `lib/storage/branding-storage.ts`, `lib/storage/branding-storage-client.ts`.

SQL RLS: `supabase/008-branding-storage-policies.sql` (lectura pública, escritura solo `is_admin()`).

Validaciones cliente: PNG/JPEG/WebP/SVG, máx. 2 MB. Preview local mientras sube; `BrandLogo` con fallback si la URL falla.

Al subir un logo nuevo desde Storage, se intenta borrar el archivo anterior del mismo bucket (opcional).

### Tamaño del logo (Fase 8C.3)

Columna `logo_size` (`supabase/007-site-settings-logo-size.sql`). Valores: `sm` (32px), `md` (40px), `lg` (56px), `xl` (72px). Default: **md**.

Resolución: DB → fallback archivo → `md`. `BrandLogo` usa `logoSize` del runtime si no se pasa `size` explícito (el hero público sigue forzando `lg`).

Selector en pestaña Branding; preview lateral reacciona al instante.

### Presets

`lib/business-presets.ts` → `branding.accentColor` por tipo de negocio.

Componentes: `components/ui/tabs.tsx`, `site-settings-editor.tsx`, `site-settings-presets-tab.tsx`, `site-settings-advanced-tab.tsx`, `site-settings-branding-preview.tsx`.

## Editar configuración (Fase 6B.2)

1. Entra como **admin** → **Configuración** en el sidebar.
2. Completa las pestañas que necesites.
3. **Guardar configuración** → Server Action `saveSiteSettings`.

### Campos editables

| Sección | Campos DB |
|---------|-----------|
| General | `app_name`*, `app_short_name`, `app_description`, `app_url`, `allow_public_registration` |
| Negocio | `business_type`*, `business_name`, `business_category` |
| Branding | `logo_text`, `logo_image_url`, `logo_size`, `slogan`, `accent_color` (HEX `#rrggbb`) |

\* Obligatorios en el formulario.

### Validaciones

- `app_name` y `business_type` requeridos.
- `business_type` debe ser uno de: `beauty_salon`, `restaurant`, `ecommerce`, `diary`, `music_group`, `admin_system`.
- `app_url` opcional; si se envía, debe ser URL `http://` o `https://`.
- Textos vacíos se guardan como `null` (fallback a archivos o preset al leer).
- `accent_color` opcional; HEX inválido rechaza el guardado.

### Resetear un valor (usar fallback de archivos por campo)

Deja el campo **vacío** en el formulario y guarda. En DB quedará `null` y al leer se usará `lib/site-config.ts` o el preset para ese campo.

### Restaurar configuración de archivo (Fase 7A)

En **Configuración persistida**, si el origen es `database`, usa **Restaurar configuración de archivo**.

- Server Action: `resetSiteSettings()` (solo admin).
- Elimina la fila en `public.site_settings`.
- Revalida `/`, `/dashboard`, `/items`, `/admin/settings`.
- Tras el reset: origen `file`, branding/menú/dashboard según `lib/site-config.ts` + preset de archivo.
- También restaura `allowPublicRegistration` al valor de `lib/site-config.ts` (default `true`).

### Registro público (Fase 10A)

Checkbox **Permitir registro público** en pestaña General.

- Columna `allow_public_registration` (`009-superadmin-and-registration-settings.sql`).
- `false` → `/registro` bloqueado (UI + Server Action).
- `NULL` en DB → fallback a `site-config.ts`.

Guía completa: [10-superadmin-y-registro-publico.md](./10-superadmin-y-registro-publico.md).

Alternativa manual en SQL:

```sql
delete from public.site_settings;
```

### Primera vez

Si no existe fila, el guardado hace **INSERT** con `singleton_key = 1`. Si ya existe, **UPDATE** de la misma fila.

### SQL y permisos

Ejecuta los scripts **`004`–`008`** según [supabase/README.md](../supabase/README.md) si aún no lo hiciste (`004-site-settings.sql` es la base).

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
| `lib/accent-color.ts` | Resolución y validación HEX |
| `components/branding/brand-accent.tsx` | AccentButton, AccentLink, AccentBadge, AccentNavLink |
| `lib/storage/branding-storage-client.ts` | Upload al bucket `branding` |
| `components/admin/site-settings-logo-upload.tsx` | Input file + preview |
| `lib/brand-logo.ts` | `getBrandInitial()` |
| `components/branding/brand-logo.tsx` | `BrandLogo`, `BrandLogoHomeLink` |
| `lib/accent-styles.ts` | Estilos y contraste |
| `components/layout/app-sidebar-nav.tsx` | Nav privada con acento |
| `components/admin/site-settings-accent-field.tsx` | Campo color en Branding |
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

## Auditoría (10E)

Al **guardar** o **restaurar** la configuración global se registran logs:

| Acción | `action` |
|--------|----------|
| Guardar en DB | `settings.updated` (metadata: `changed_fields`, `source: database`) |
| Restaurar a archivos | `settings.reset` (metadata: `source_after: file`) |

Consulta el historial en **`/admin/audit`**. Detalle: [12-auditoria-administrativa.md](./12-auditoria-administrativa.md).

## Próxima fase

Runtime en perfil y resto de pantallas; widgets y analytics avanzados.
