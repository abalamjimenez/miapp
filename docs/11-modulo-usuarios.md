# Módulo de usuarios — `/admin/users` (Fases 10B.1–10C.3)

Listado administrativo, **cambio de roles** (10B.2), **activar/desactivar** cuentas (10B.3) y **creación con password temporal** (10C.1).

## Acceso

| Rol | `/admin/users` | Crear usuario | Editar roles | Activar/desactivar |
|-----|----------------|---------------|--------------|---------------------|
| `user` | No | No | No | No |
| `admin` | Sí (lectura) | No | No | No |
| `superadmin` | Sí | Sí | Sí | Sí |

- Listado: `requireAdmin()`
- Edición: `canManageUsers()` → solo **superadmin**
- Bloqueo de acceso: `profiles.is_active = false` → `requireActiveProfile()` cierra sesión

## SQL

| Migración | Contenido |
|-----------|-----------|
| `010-admin-users-list.sql` | Listado + RLS lectura |
| `011-user-role-management.sql` | Cambio de rol |
| `012-user-active-status.sql` | Columna `is_active`, `count_active_superadmins()`, `admin_update_user_active_status()`, listado actualizado |
| `013-force-temporary-password-change.sql` | `must_change_password`, listado admin con estado de contraseña |
| `014-admin-audit-logs.sql` | Tabla `admin_audit_logs` y RPCs de auditoría |

El listado, roles y estado activo **no** usan `service_role` (RPC + RLS). La **creación de usuarios** (10C.1) sí usa la Admin API **solo en servidor** (`lib/supabase/admin.ts`).

## Crear usuarios — password temporal (10C.1)

### Variable de entorno (solo servidor)

```env
SUPABASE_SERVICE_ROLE_KEY=...
```

- **Sin** prefijo `NEXT_PUBLIC_`
- **Nunca** importar `lib/supabase/admin.ts` ni la clave en componentes cliente
- En Vercel: añadir la variable solo en el proyecto del servidor (misma restricción que en local)

Obtén la clave en Supabase → **Project Settings → API → service_role**.

### Flujo

1. Superadmin abre `/admin/users` → formulario **Crear usuario**
2. Email, contraseña temporal (mín. 8 caracteres; botón **Generar** / **Copiar**)
3. Rol inicial (`user` | `admin` | `superadmin`) y checkbox **Usuario activo**
4. Server Action `createUserWithTemporaryPasswordAction()`:
   - `requireSuperAdmin` (app)
   - `auth.admin.createUser({ email_confirm: true, user_metadata: { created_by_admin: true } })`
   - `upsert` en `public.profiles` (`role`, `is_active`)
5. La contraseña **no** se guarda en la base de datos

### Seguridad

- Solo **superadmin** puede crear usuarios
- Email duplicado → mensaje claro
- Usuario inactivo: no puede mantener sesión (`requireActiveProfile`)

### UX

Aviso: compartir el password temporal y pedir al usuario que la cambie en **`/perfil` → Seguridad** (Fase 10C.2).

### Código

| Archivo | Uso |
|---------|-----|
| `lib/supabase/admin.ts` | Cliente Admin (`server-only`) |
| `lib/users/create-user-admin.ts` | Auth + profile |
| `lib/users/create-user-validation.ts` | Validación FormData |
| `components/users/create-user-form.tsx` | UI (solo si `canManageUsers`) |
| `app/(app)/admin/users/actions.ts` | `createUserWithTemporaryPasswordAction` |

## Reglas críticas — roles (10B.2)

- Sin auto-degradación de rol
- ≥ 1 superadmin (por rol, no solo activos)

## Reglas críticas — estado activo (10B.3)

### A) Sin auto-desactivación

Un superadmin **no puede desactivar su propia cuenta**.

### B) Al menos un superadmin activo

No se puede desactivar al **último** superadmin que sigue activo.

Mensaje: *«Debe existir al menos un superadmin activo.»*

### C) Cuenta desactivada

Si `is_active = false`:

- `requireActiveProfile()` en el layout `(app)` hace **signOut** y redirige a `/login?error=account_deactivated`
- Mensaje: *«Tu cuenta está desactivada. Contacta a un administrador.»*

## UI

| Componente | Uso |
|------------|-----|
| `create-user-form.tsx` | Alta con password temporal (superadmin) |
| `user-role-actions.tsx` | Rol (superadmin) |
| `user-active-actions.tsx` | Activar / Desactivar + confirmación |
| `user-account-status-badge.tsx` | Badge Activo / Desactivado |
| `user-password-status-badge.tsx` | Contraseña temporal / actualizada |
| `must-change-password-banner.tsx` | Aviso obligatorio en `/perfil` |
| `user-password-reset-actions.tsx` | Asignar contraseña temporal (superadmin) |
| `temporary-password-field.tsx` | Campo generar/copiar (crear y reset) |

## Limitaciones

Sin eliminar usuarios ni invitaciones/reset por email automático (fases futuras). Auditoría básica: [12-auditoria-administrativa.md](./12-auditoria-administrativa.md).

## Filtros y búsqueda (10F)

`/admin/users` acepta **search params** en la URL (SSR):

| Param | Valores |
|-------|---------|
| `q` | Búsqueda por email |
| `role` | `user`, `admin`, `superadmin` (omitir = todos) |
| `active` | `true`, `false` (omitir = todos) |
| `password` | `temporary`, `updated` (omitir = todos) |

Ejemplo: `/admin/users?q=correo&role=admin&active=true&password=temporary`

Componentes: `components/users/users-filters.tsx`, `lib/users/user-list-filters.ts`.

## Paginación (10G)

Parámetros adicionales:

| Param | Default | Valores |
|-------|---------|---------|
| `page` | `1` | entero ≥ 1 |
| `perPage` | `10` | `10`, `25`, `50` |

Ejemplo: `/admin/users?page=2&role=admin&perPage=25&q=correo`

Flujo SSR: obtener listado → filtrar → `paginateItems()` → controles en `components/admin/pagination-controls.tsx`.

Al cambiar filtros se vuelve a **página 1** (se conserva `perPage`).

## Exportación CSV (10H)

- Ruta: **`GET /admin/users/export`**
- Permisos: **admin** y **superadmin** (mismas reglas que la vista)
- Respeta filtros de URL (`q`, `role`, `active`, `password`) — **sin** `page` / `perPage`
- Exporta **todos** los resultados filtrados, no solo la página visible
- Registra **`users.exported`** en auditoría (metadata: `filters` + `result_count`, sin filas del CSV)

Columnas exportadas: `id`, `email`, `role`, `is_active`, `must_change_password`, `provider`, `created_at`, `updated_at`.

**No se exportan:** contraseñas, tokens, `service_role` ni metadata sensible.

Helpers: `lib/csv/create-csv.ts`, `lib/csv/export-users-csv.ts`, `components/admin/export-csv-button.tsx`.

## Cambio de contraseña desde perfil (10C.2)

Cualquier usuario **autenticado y activo** puede cambiar su propia contraseña en **`/perfil`** (sección **Seguridad**).

| Aspecto | Detalle |
|---------|---------|
| API | `supabase.auth.updateUser({ password })` con sesión del usuario |
| `service_role` | **No** se usa |
| Persistencia | La contraseña **no** se guarda en `public.profiles` |
| Validación | Mín. 8 caracteres, al menos una letra y un número; confirmación obligatoria |

Archivos: `app/(app)/perfil/actions.ts` (`updatePasswordAction`), `components/profile/change-password-form.tsx`, `lib/auth/validate-password.ts`.

Flujo recomendado tras 10C.1: superadmin crea usuario con password temporal → usuario inicia sesión → cambia contraseña en `/perfil`.

## Cambio obligatorio de contraseña temporal (10C.3)

Migración: **`013-force-temporary-password-change.sql`** — columna `profiles.must_change_password`.

| Momento | `must_change_password` |
|---------|------------------------|
| Alta por superadmin (10C.1) | `true` |
| Tras `updatePasswordAction` en `/perfil` | `false` |
| Registro público / otros | `false` (default) |

### Bloqueo server-side

Si `must_change_password = true` (y cuenta activa):

- **Solo** puede usar **`/perfil`** (cambiar contraseña).
- `/dashboard`, `/items`, `/admin/*` → redirección a `/perfil?reason=must_change_password`.
- Implementado en **proxy** (`lib/supabase/proxy.ts`) y layout `(app)` (`requireFullAppAccessForPath` + header `x-pathname`).

### UI

- Banner en `/perfil`: *«Debes cambiar tu contraseña temporal antes de continuar.»*
- Sección **Seguridad** destacada; información personal oculta hasta completar el cambio.
- En `/admin/users`: badge **Contraseña temporal** / **Contraseña actualizada**.

La contraseña **no** se guarda en DB; solo el flag booleano.

## Reset de contraseña por superadmin (10D)

Desde `/admin/users`, un **superadmin** puede asignar una **nueva contraseña temporal** a otro usuario.

| Paso | Detalle |
|------|---------|
| Auth | `auth.admin.updateUserById` (Admin API, solo servidor) |
| Perfil | `must_change_password = true` |
| Acceso | El usuario debe cambiarla en `/perfil` antes de usar la app |
| Propia cuenta | **No** se puede resetear desde admin; usar `/perfil` → Seguridad |

No se guarda la contraseña en DB ni se envía correo automático (fase futura).

Archivos: `resetUserPasswordAction`, `lib/users/reset-user-password-admin.ts`, `components/users/user-password-reset-actions.tsx`, `components/users/temporary-password-field.tsx`.

### Auditoría (10E)

Las acciones de usuarios anteriores generan logs consultables en **`/admin/audit`** (admin y superadmin). Ver [12-auditoria-administrativa.md](./12-auditoria-administrativa.md).

- Auditoría de cambios

## Roadmap

| Fase | Contenido |
|------|-----------|
| **10C.1** | Crear usuarios + password temporal (hecho) |
| **10C.2** | Cambio de contraseña en `/perfil` (hecho) |
| **10C.3** | Obligatorio cambiar temporal antes de usar la app (hecho) |
| **10D** | Reset contraseña temporal por superadmin (hecho) |
| **10E** | Auditoría administrativa `/admin/audit` (hecho) |
| **10F** | Filtros y búsqueda en usuarios y auditoría (hecho) |
| **10G** | Paginación (`page`, `perPage`) en usuarios y auditoría (hecho) |
| **10H** | Exportación CSV con filtros (hecho) |
| **10I+** | Invitaciones, reset por email, paginación SQL |
