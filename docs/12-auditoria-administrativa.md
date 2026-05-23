# Auditoría administrativa (Fase 10E)

Trazabilidad básica de acciones sensibles en el panel de administración.

## Acceso

| Rol | `/admin/audit` |
|-----|----------------|
| `user` | No |
| `admin` | Sí (lectura) |
| `superadmin` | Sí (lectura) |

Protección: `requireAdmin()` + RLS + RPC `admin_list_audit_logs` (solo `is_admin()`).

## SQL

Migración: **`supabase/014-admin-audit-logs.sql`**

- Tabla `public.admin_audit_logs`
- RLS: **SELECT** solo admin/superadmin
- Sin INSERT/UPDATE/DELETE desde cliente
- RPC `insert_admin_audit_log` (security definer, `actor_user_id = auth.uid()`)
- RPC `admin_list_audit_logs` (últimos **100** registros)

## Eventos registrados

| `action` | Origen |
|----------|--------|
| `user.created` | Alta con contraseña temporal |
| `user.role_changed` | Cambio de rol |
| `user.activated` / `user.deactivated` | Estado activo |
| `user.password_reset` | Contraseña temporal asignada |
| `settings.updated` | Guardar `/admin/settings` |
| `settings.reset` | Restaurar configuración a archivos |

## Qué NO se guarda

- Contraseñas (ni temporales ni hashes)
- `service_role` ni tokens
- Contenido completo de formularios con datos sensibles

En reset de contraseña: `password_logged: false` en metadata.

## Código

| Archivo | Uso |
|---------|-----|
| `lib/audit/admin-audit-log.ts` | `createAdminAuditLog()` — no falla la acción principal |
| `lib/audit/list-admin-audit-logs.ts` | Lectura para `/admin/audit` |
| `lib/audit/admin-audit-actions.ts` | Constantes y etiquetas |
| `components/audit/audit-log-table.tsx` | UI responsive |

## Limitaciones actuales

- Sin auditoría de CRUD `/items`
- Sin exportación CSV ni filtros avanzados
- Sin retención automática ni notificaciones
- Sin dashboard de analytics

## Futuras fases

- Más eventos (items, login admin, etc.)
- Filtros por fecha/actor/acción
- Exportación y políticas de retención
