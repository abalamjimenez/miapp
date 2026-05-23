# Superadmin y registro público (Fase 10A)

## Roles

| Rol | Valor DB | Acceso |
|-----|----------|--------|
| Usuario | `user` | Dashboard, perfil, items (por defecto al registrarse) |
| Administrador | `admin` | Lo anterior + `/admin`, `/admin/settings` |
| Superadmin | `superadmin` | **Mismos permisos que admin** hoy; reservado para futuras fases (p. ej. `/admin/users`) |

Helpers en `types/roles.ts`:

- `isAdminRole(role)` → `admin` o `superadmin`
- `isSuperAdminRole(role)` → solo `superadmin`
- `formatRoleLabel(role)` → etiquetas legibles (User, Admin, Superadmin)

`requireAdmin()` permite **admin** y **superadmin**.  
`requireSuperAdmin()` solo **superadmin** (para módulos futuros).

## SQL

Migración: **`supabase/009-superadmin-and-registration-settings.sql`**

- Constraint `profiles_role_check`: `user`, `admin`, `superadmin`
- Función `is_admin()` actualizada (admin + superadmin en RLS)
- Columna `site_settings.allow_public_registration` (boolean, `NULL` = fallback archivo)

En instalaciones nuevas, `001` y `004` ya incluyen constraint y columna; ejecuta `009` en proyectos existentes.

## Primer superadmin

1. Crea el usuario en **Supabase → Authentication → Users** (o regístrate y promuévelo).
2. Copia el **UUID** del usuario.
3. SQL Editor:

```sql
update public.profiles
set role = 'superadmin'
where id = 'UUID_DEL_USUARIO';
```

> `public.profiles` no guarda email; usa siempre el `id` de `auth.users`.

4. Cierra sesión y vuelve a entrar.

Para dejar solo admin (sin superadmin):

```sql
update public.profiles
set role = 'admin'
where id = 'UUID_DEL_USUARIO';
```

## Registro público configurable

### Archivo (`lib/site-config.ts`)

```ts
allowPublicRegistration: true,  // default
```

### Base de datos

Columna `allow_public_registration` en `public.site_settings`.

Cadena al leer:

```
DB (si no es NULL) → site-config.ts → true
```

### Admin

En **/admin/settings → General**:

- **Permitir registro público** (checkbox)
- Preview lateral muestra Sí/No
- Al guardar persiste en `site_settings`

### Comportamiento en `/registro`

Si está **desactivado**:

1. La página (server) muestra mensaje y enlace a login (sin formulario).
2. La Server Action `signUpAction` rechaza el alta con:  
   `El registro público está deshabilitado.`
3. El botón «Registrarme» del header público se oculta.

### Reset de configuración

Al restaurar config a archivos (pestaña Avanzado), se elimina la fila DB → vuelve el valor de `site-config.ts` (`true` por defecto).

## Módulo `/admin/users` (10B.1–10B.2)

Listado para **admin** (lectura) y **superadmin**. El superadmin puede **cambiar roles** desde la UI (RPC `admin_update_user_role`). Ver [11-modulo-usuarios.md](./11-modulo-usuarios.md).

Reglas: no auto-degradación; siempre al menos un superadmin; `canManageUsers()` = solo superadmin.

**10B.3:** `profiles.is_active` — superadmin activa/desactiva; cuentas inactivas pierden acceso (sign out + mensaje en login). Siempre ≥ 1 superadmin **activo**.

Altas desde admin: **10C.1**. Cambio de contraseña por el usuario: **10C.2** (ver abajo).

## Contraseña temporal y `/perfil` (10C.2)

Si un **superadmin** crea un usuario con contraseña temporal (Admin API + `SUPABASE_SERVICE_ROLE_KEY` solo en servidor):

1. Comparte email y contraseña temporal con el usuario.
2. El usuario inicia sesión (si `is_active = true`).
3. Tras iniciar sesión, el sistema **solo permite `/perfil`** hasta cambiar la contraseña (`must_change_password = true`, Fase 10C.3).
4. En **`/perfil` → Seguridad** cambia su contraseña con `updatePasswordAction()` → `supabase.auth.updateUser({ password })` y `must_change_password = false`.
5. La contraseña **no** se guarda en `public.profiles`; solo el flag `must_change_password` y Auth.

Usuarios inactivos no acceden al área privada (`requireActiveProfile()`); el bloqueo por inactivo tiene prioridad sobre el cambio de contraseña.

### Reset de contraseña (10D)

Un **superadmin** puede asignar otra contraseña temporal desde **`/admin/users`** (columna Contraseña → *Asignar contraseña temporal*):

- Reemplaza la contraseña en Supabase Auth (Admin API).
- Marca `must_change_password = true`.
- El usuario debe cambiarla en `/perfil` al iniciar sesión.
- **No** hay envío de correo automático; comparte la contraseña por un canal seguro.
- No puedes resetear **tu propia** contraseña desde admin (usa `/perfil` → Seguridad).

## Limitaciones actuales (10A)

**No incluido todavía en gestión editable:**

- Cambiar roles desde UI
- Crear usuarios desde el panel
- Invitaciones por email
- Supabase Admin API / service role en la app
- Gestión de roles desde UI

## Futuras fases

- **10C** — Crear usuarios e invitaciones
- Auditoría de cambios de rol

## Verificación rápida

- [ ] `009` ejecutado en Supabase
- [ ] Superadmin accede a `/admin` y `/admin/settings`
- [ ] User no accede a `/admin`
- [ ] Con registro activado: `/registro` funciona
- [ ] Con registro desactivado: mensaje + action bloqueada
- [ ] Reset config restaura `allowPublicRegistration` del archivo
