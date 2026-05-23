# Módulos y arquitectura (Fase 11A)

Catálogo centralizado de módulos de la plantilla. Esta fase es **preparatoria**: define tipos, catálogo y lectura en runtime **sin** activar/desactivar módulos desde settings ni cambiar el sidebar.

## Catálogo

Fuente única: **`lib/modules/modules-catalog.ts`**

| Clave | Categoría | Admin | Default | Presets |
|-------|-----------|-------|---------|---------|
| `items` | core | No | Sí | beauty_salon, restaurant, ecommerce |
| `users` | admin | Sí | Sí | los tres |
| `audit` | admin | Sí | Sí | los tres |
| `settings` | admin | Sí | Sí | los tres |
| `branches` | future | Sí | No | solo `beauty_salon` (reservado) |

Cada entrada incluye: `key`, `label`, `description`, `category`, `adminOnly`, `required`, `defaultEnabled`, `availableIn`, `navigation` (`href` + `icon` como string).

## Tipos

**`types/app-module.ts`**

- `AppModuleKey`, `AppModuleDefinition`, `AppModuleCategory`
- Categorías: `core`, `admin`, `business`, `future`
- Iconos: claves string (`package`, `users`, `shield`, `settings`, `store`) — sin resolver componentes Lucide aún

## Helpers

**`lib/modules/module-helpers.ts`**

| Función | Uso |
|---------|-----|
| `getAllModules()` | Listado completo del catálogo |
| `getModuleByKey(key)` | Una definición por clave |
| `getModulesByCategory(category)` | Filtrar por categoría |
| `getModulesForBusinessType(type)` | Módulos disponibles (con fallback de preset) |
| `getDefaultEnabledModules(type)` | Claves con `defaultEnabled: true` |
| `isModuleAvailableForBusinessType(key, type)` | Comprobación puntual |

## Runtime

`getRuntimeBusinessState()` expone además de lo existente:

- **`availableModules`** — definiciones disponibles para el `activeBusinessType`
- **`defaultEnabledModules`** — claves habilitadas por defecto (sin columna `enabled_modules` aún)

La navegación del sidebar **no** usa el catálogo todavía; sigue construyéndose como antes (`privateNavItems`, `adminNavItems`).

El label visible de `/items` sigue en **`itemsModule`** (preset de negocio), no en el label genérico del catálogo.

## Qué NO incluye esta fase

- Toggle activar/desactivar en `/admin/settings`
- Persistencia `enabled_modules` en DB
- Ocultar rutas o permisos por módulo
- CRUD de sucursales (`branches`)
- Navegación dinámica desde el catálogo

## Roadmap

| Fase | Contenido |
|------|-----------|
| **11A** | Catálogo + tipos + runtime lectura (hecho) |
| **11B+** | Activación dinámica, nav desde catálogo, permisos por módulo |

## Archivos

| Archivo | Rol |
|---------|-----|
| `lib/modules/modules-catalog.ts` | Definiciones |
| `lib/modules/module-helpers.ts` | Consultas |
| `lib/modules/index.ts` | Reexportaciones |
| `lib/modules.ts` (raíz) | Textos síncronos de `items` (legacy) |
| `types/app-module.ts` | Tipos |
| `types/runtime-business.ts` | Snapshot ampliado |
