# Supabase

## Crear proyecto

1. [database.new](https://database.new) o Dashboard → New project.
2. Guarda la contraseña de la base de datos.
3. **Settings → API**: copia URL y clave pública a `.env.local`.

## Authentication — URLs

En **Authentication → URL Configuration**:

| Campo | Valor (ejemplo local) |
|-------|------------------------|
| Site URL | `http://localhost:3000` |
| Redirect URLs | `http://localhost:3000/**` |

En producción sustituye por tu dominio de Vercel, por ejemplo `https://mi-app.vercel.app/**`.

Incluye al menos:

- `/auth/confirm`
- `/auth/update-password`
- `/dashboard` (tras confirmar email o login)

## SQL — Migraciones

Orden completo de scripts: **[supabase/README.md](../supabase/README.md)**.

### Tabla `profiles` (obligatorio)

Ejecuta **`supabase/001-profiles-and-roles.sql`** en el **SQL Editor** del dashboard.

Crea:

- Tabla `public.profiles` ligada a `auth.users`
- RLS (select, insert, update solo el propio usuario)
- Trigger `updated_at`
- Trigger que crea perfil al registrarse

### Usuarios ya existentes

Si registraste usuarios **antes** de ejecutar el SQL, descomenta y ejecuta al final del script:

```sql
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;
```

## Comprobar

1. Table Editor → `profiles` debe existir.
2. Registra un usuario en `/registro`.
3. Debe aparecer una fila en `profiles` con el mismo `id` que `auth.users`.
4. Edita nombre y teléfono en `/perfil`.

## Roles admin

Para dar acceso al panel `/admin`, asigna el rol en SQL:

```sql
update public.profiles
set role = 'admin'
where id = 'USER_ID';
```

Guía completa: [05-roles.md](./05-roles.md).

## Archivos que no debes cambiar sin motivo

- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/proxy.ts`
- `proxy.ts`
- `app/auth/confirm/route.ts`

Contienen el flujo de cookies y verificación OTP probado con la plantilla oficial.
