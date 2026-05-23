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
| `users.exported` | Exportación CSV de usuarios |
| `audit.exported` | Exportación CSV de auditoría |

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
- Sin filtros avanzados en servidor (RPC con parámetros)
- Sin retención automática ni notificaciones
- Sin dashboard de analytics
- Listado base: hasta **5000** registros del RPC (migración `015`); paginación en app
- Sin paginación SQL (offset/limit en RPC) todavía

## Filtros y búsqueda (10F)

`/admin/audit` acepta **search params**:

| Param | Valores |
|-------|---------|
| `q` | Actor, objetivo o email |
| `action` | `user.created`, `user.role_changed`, … (omitir = todas) |
| `range` | `today`, `7d`, `30d` (omitir = todas) |

Ejemplo: `/admin/audit?q=admin&action=user.created&range=7d`

Componentes: `components/audit/audit-filters.tsx`, `lib/audit/audit-list-filters.ts`.

Compartir la URL conserva los filtros al refrescar.

## Paginación (10G)

| Param | Default | Valores |
|-------|---------|---------|
| `page` | `1` | entero ≥ 1 |
| `perPage` | `10` | `10`, `25`, `50` |

Ejemplo: `/admin/audit?page=2&action=user.created&range=7d&perPage=25`

Helpers: `lib/pagination/pagination-search-params.ts`, `lib/pagination/paginate-items.ts`, `components/admin/pagination-controls.tsx`.

## Exportación CSV (10H)

Misma lógica de filtros que el listado; exportación vía **`GET /admin/audit/export`**.

Al exportar se registra **`audit.exported`** (metadata: filtros + `result_count`, sin filas del CSV).

Ver también exportación de usuarios en [11-modulo-usuarios.md](./11-modulo-usuarios.md#exportación-csv-10h).

## Futuras fases

- Más eventos (items, login admin, etc.)
- Filtros por fecha/actor/acción
- Exportación y políticas de retención
