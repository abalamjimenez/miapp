# Migraciones SQL (Supabase)

Scripts para ejecutar **en orden** en el **SQL Editor** del dashboard de Supabase al instalar la plantilla en un proyecto nuevo.

Cada archivo es **idempotente** (`if not exists`, etc.): en proyectos existentes puedes ejecutar solo los que falten, respetando las dependencias.

## Base estable (cierre funcional)

Esta carpeta define el esquema de la **versión congelada** de la plantilla (hasta Fase **11D**). Para validar una instalación desde cero, usa el checklist en [docs/14-checklist-cierre-funcional.md](../docs/14-checklist-cierre-funcional.md).

## Orden de ejecución

| # | Archivo | Requisito | Qué crea |
|---|---------|-----------|----------|
| 1 | `001-profiles-and-roles.sql` | — | Tabla `profiles`, RLS, triggers, helper `is_admin()` |
| 2 | `002-items.sql` | 001 | Tabla `items` y políticas RLS |
| 3 | `003-items-price-duration.sql` | 002 | Columnas `price`, `duration_minutes` en `items` |
| 4 | `004-site-settings.sql` | 001 | Tabla `site_settings` (config global, una fila) |
| 5 | `005-site-settings-accent-color.sql` | 004 | Columna `accent_color` |
| 6 | `006-site-settings-logo-image-url.sql` | 004 | Columna `logo_image_url` |
| 7 | `007-site-settings-logo-size.sql` | 004 | Columna `logo_size` |
| 8 | `008-branding-storage-policies.sql` | 001 | Bucket Storage `branding` y políticas RLS |
| 9 | `009-superadmin-and-registration-settings.sql` | 001, 004 | Rol `superadmin`, `is_admin()` ampliado, `allow_public_registration` |
| 10 | `010-admin-users-list.sql` | 001, 009 | RLS lectura perfiles admin + RPC `admin_list_users` |
| 11 | `011-user-role-management.sql` | 001, 010 | Cambio de rol solo superadmin (`admin_update_user_role`) |
| 12 | `012-user-active-status.sql` | 001, 011 | `is_active`, activar/desactivar (`admin_update_user_active_status`) |
| 13 | `013-force-temporary-password-change.sql` | 001, 012 | `must_change_password`, listado admin actualizado |
| 14 | `014-admin-audit-logs.sql` | 001 | Tabla `admin_audit_logs`, RPC insert/list |
| 15 | `015-audit-logs-list-limit.sql` | 014 | Límite listado auditoría → 5000 (paginación app) |
| 16 | `016-enabled-modules.sql` | 004 | Columna `enabled_modules` (módulos activos, Fase 11B) |

## Instalación mínima

Solo quieres auth + perfil:

1. `001-profiles-and-roles.sql`

## Instalación recomendada (plantilla completa)

Para una **instalación nueva desde cero**, tienes dos opciones válidas:

1. Ejecutar `supabase/install-full.sql` y luego crear/verificar el bucket `branding`.
2. Ejecutar del **001** al **016** en orden, sin saltar números.

`install-full.sql` es un consolidado de conveniencia para proyectos nuevos. Los archivos numerados siguen siendo la fuente de verdad para mantenimiento, revisión y upgrades puntuales.

## Proyectos ya en producción

- Si ya ejecutaste scripts con nombres antiguos (`profiles.sql`, `site-settings-8a-accent-color.sql`, etc.), **no hace falta repetir** el mismo cambio: comprueba en Table Editor / Storage qué falta y ejecuta solo el archivo numerado equivalente que aún no hayas aplicado.
- `003-items-price-duration.sql` solo si `items` existía sin precio/duración.
- En proyectos existentes, **no uses** `install-full.sql`; aplica solo los scripts individuales que falten.

## Documentación relacionada

- **Guía completa de instalación:** [docs/09-guia-instalacion-nuevo-proyecto.md](../docs/09-guia-instalacion-nuevo-proyecto.md) · web [/docs/install](/docs/install)
- **Checklist cierre funcional / QA:** [docs/14-checklist-cierre-funcional.md](../docs/14-checklist-cierre-funcional.md)
- Perfiles y auth: [docs/02-supabase.md](../docs/02-supabase.md)
- CRUD `/items`: [docs/06-crud-items.md](../docs/06-crud-items.md)
- `/admin/settings`: [docs/08-admin-settings.md](../docs/08-admin-settings.md)
- Roles admin: [docs/05-roles.md](../docs/05-roles.md)
