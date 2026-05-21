# Roles (user / admin)

La plantilla define dos roles en `public.profiles.role`:

| Rol | Valor | Acceso |
|-----|-------|--------|
| Usuario | `user` | Dashboard, perfil (por defecto al registrarse) |
| Administrador | `admin` | Lo anterior + `/admin` |

Tipos y helpers en el código:

- `types/roles.ts` — `UserRole`, `isAdmin()`, `normalizeRole()`
- `lib/auth/get-current-profile.ts` — `getCurrentProfile()`, `requireAdmin()`

## Asignar un administrador (SQL)

1. Obtén el `id` del usuario en **Authentication → Users** o en `public.profiles`.
2. Ejecuta en el **SQL Editor**:

```sql
update public.profiles
set role = 'admin'
where id = 'USER_ID';
```

Sustituye `USER_ID` por el UUID real, por ejemplo:

```sql
update public.profiles
set role = 'admin'
where id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
```

3. Cierra sesión y vuelve a entrar (o recarga `/perfil`) para ver el enlace **Admin** en el sidebar.

## Quitar rol admin

```sql
update public.profiles
set role = 'user'
where id = 'USER_ID';
```

## Rutas `/admin` y `/admin/settings`

- Requiere sesión (layout `(app)` + proxy).
- `requireAdmin()` redirige a `/dashboard` si el rol no es `admin`.
- El sidebar admin muestra **Administración** y **Configuración** solo a usuarios `admin`.
- `/admin/settings` (Fase 6A): vista previa de la plantilla; solo lectura. Ver [08-admin-settings.md](./08-admin-settings.md).

## Seguridad

- El formulario de **perfil** no incluye el campo `role`; la Server Action no lo actualiza.
- Para módulos admin futuros, usa siempre `requireAdmin()` al inicio de páginas o Server Actions.
- Si añades tablas sensibles, define políticas RLS que comprueben rol (por ejemplo vía función `security definer` o columna en `profiles`).

## Extender roles

1. Añade valores en `types/roles.ts` y `site.defaultRole` si aplica.
2. Crea helpers `requireRole('editor')` siguiendo el patrón de `requireAdmin()`.
3. Actualiza políticas RLS en Supabase según el nuevo modelo.
