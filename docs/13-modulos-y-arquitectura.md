# Módulos y arquitectura (Fases 11A–11D)

Catálogo centralizado, activación en settings, navegación dinámica y **module guards** (bloqueo real de rutas).

## Catálogo (11A)

Fuente única: **`lib/modules/modules-catalog.ts`**

| Clave | Categoría | Required | Default | Presets |
|-------|-----------|----------|---------|---------|
| `items` | core | Sí | Sí | los tres |
| `users` | admin | No | Sí | los tres |
| `audit` | admin | No | Sí | los tres |
| `settings` | admin | Sí | Sí | los tres |
| `branches` | future · Próximamente | No | No | solo `beauty_salon` |

## Activación (11B)

- Columna **`site_settings.enabled_modules`** (`text[]`, nullable)
- Pestaña **Módulos** en `/admin/settings`
- **`resolvedEnabledModules`** en runtime (DB → defaults → required)

Migración: **`016-enabled-modules.sql`**.

## Navegación visual (11C)

| Área | Comportamiento |
|------|----------------|
| **Sidebar** / drawer móvil | Menú desde `resolvedEnabledModules` |
| **Dashboard** | Métricas y CTAs solo de módulos activos |
| **`/admin`** | Enlaces a módulos activos |

Los módulos **required** (`items`, `settings`) siempre visibles. Los admin (`users`, `audit`) requieren rol admin **y** módulo activo.

## Module guards — protección real (11D)

### Qué hace 11D

| Área | Comportamiento |
|------|----------------|
| **Páginas SSR** | `requireEnabledModule("audit")` etc. → redirect si desactivado |
| **Export CSV** | `requireEnabledModuleForExport()` → **403** |
| **Server Actions** | `ensureEnabledModuleForAction()` → error en formulario |
| **Redirect** | `/admin?module_disabled=audit` + alerta amigable |
| **Required** | `items`, `settings` nunca bloqueados |

### Rutas protegidas (inicial)

| Módulo | Rutas |
|--------|--------|
| `users` | `/admin/users`, `/admin/users/export`, actions en `admin/users/actions.ts` |
| `audit` | `/admin/audit`, `/admin/audit/export` |
| `items` | `/items` (guard preparado; required por ahora) |

Nuevos módulos: registrar `navigation.href` en el catálogo y llamar `requireEnabledModule` en sus páginas.

### Helpers — `lib/modules/module-guards.ts`

| Función | Uso |
|---------|-----|
| `requireEnabledModule(key)` | Server Components / páginas |
| `requireEnabledModuleForExport(key)` | Route handlers CSV |
| `ensureEnabledModuleForAction(key)` | Server Actions |
| `canAccessModuleRoute(key, resolved)` | Comprobaciones |
| `getModuleKeyForPath(pathname)` | Mapeo ruta → módulo |
| `getDisabledModuleRedirect(key)` | URL de aviso |

### 11C vs 11D

| Fase | Efecto |
|------|--------|
| **11C** | Ocultar del menú y dashboard |
| **11D** | Bloquear acceso SSR, export y actions |

La URL directa a un módulo desactivado **ya no carga** la página; redirige a `/admin` con mensaje.

## Resolución runtime

```
DB enabled_modules
  → resolveEnabledModules()
  → navegación + visibilidad (11C) + guards (11D)
```

## Roadmap

| Fase | Contenido |
|------|-----------|
| **11A** | Catálogo + tipos (hecho) |
| **11B** | `enabled_modules` + settings (hecho) |
| **11C** | Navegación visual dinámica (hecho) |
| **11D** | Module guards SSR + export (hecho) |

## Archivos clave

| Archivo | Rol |
|---------|-----|
| `lib/modules/module-guards.ts` | Guards y mapeo rutas |
| `components/modules/module-disabled-alert.tsx` | Aviso tras redirect |
| `lib/modules/build-runtime-navigation.ts` | Menú dinámico |
| `lib/runtime-business.ts` | Snapshot runtime |
