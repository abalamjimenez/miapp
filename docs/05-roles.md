# Roles (user / admin / superadmin)

La plantilla define tres roles en `public.profiles.role`:

| Rol | Valor | Acceso |
|-----|-------|--------|
| Usuario | `user` | Dashboard, perfil, items (por defecto al registrarse) |
| Administrador | `admin` | Lo anterior + `/admin`, `/admin/settings` |
| Superadmin | `superadmin` | **Mismos permisos que admin** en la Fase 10A; reservado para futuras fases |

Tipos y helpers en el código:

- `types/roles.ts` — `UserRole`, `isAdminRole()`, `isSuperAdminRole()`, `formatRoleLabel()`, `normalizeRole()`
- `lib/auth/get-current-profile.ts` — `getCurrentProfile()`, `requireAdmin()`, `requireSuperAdmin()`

`isAdmin()` es alias de `isAdminRole()` (admin **o** superadmin).

## Asignar administrador (SQL)

```sql
update public.profiles
set role = 'admin'
where id = 'USER_ID';
```

## Asignar superadmin (SQL)

Recomendado para el **primer operador** de la instancia. Ver [10-superadmin-y-registro-publico.md](./10-superadmin-y-registro-publico.md).

```sql
update public.profiles
set role = 'superadmin'
where id = 'USER_ID';
```

1. Obtén el `id` en **Authentication → Users**.
2. Ejecuta el SQL.
3. Cierra sesión y vuelve a entrar.

## Quitar privilegios

```sql
update public.profiles
set role = 'user'
where id = 'USER_ID';
```

## Rutas `/admin`, `/admin/users` y `/admin/settings`

- Requiere sesión (layout `(app)` + proxy).
- `requireAdmin()` redirige a `/dashboard` si el rol no es admin ni superadmin.
- El sidebar muestra **Administración**, **Usuarios** y **Configuración** para `isAdminRole()`.
- Listado y roles: [11-modulo-usuarios.md](./11-modulo-usuarios.md) (`/admin/users`; cambio de rol solo **superadmin**, 10B.2).
- Config global: [08-admin-settings.md](./08-admin-settings.md).

## SQL y RLS

La función `public.is_admin()` devuelve true para `admin` y `superadmin` (migración `009-superadmin-and-registration-settings.sql`).

Constraint en `profiles.role`: `user`, `admin`, `superadmin`.

## Seguridad

- El formulario de **perfil** no actualiza `role`.
- Server Actions admin usan `requireAdmin()` o `isAdminRole()`.
- Registro público configurable: [10-superadmin-y-registro-publico.md](./10-superadmin-y-registro-publico.md).

## Extender roles

1. Añade valores en `types/roles.ts` y actualiza el constraint SQL.
2. Crea helpers `requireRole()` siguiendo `requireAdmin()`.
3. Actualiza `is_admin()` y políticas RLS en Supabase.
