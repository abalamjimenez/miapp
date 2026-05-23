# Plantilla base — Next.js + Supabase + Vercel

Plantilla **limpia y reutilizable** (sin contenido demo del starter original) para construir aplicaciones pequeñas y medianas: tiendas, restaurantes, portales de contenido, sistemas con roles, etc.

Incluye autenticación, área privada, perfil editable y despliegue en Vercel.

## Base estable (cierre funcional)

**Versión congelada para pruebas** — sin nuevas features hasta validar instalación desde cero.

| Documento | Uso |
|-----------|-----|
| [docs/14-checklist-cierre-funcional.md](./docs/14-checklist-cierre-funcional.md) | Checklists instalación, QA, Supabase/Vercel y guía `beauty_salon` |
| [docs/09-guia-instalacion-nuevo-proyecto.md](./docs/09-guia-instalacion-nuevo-proyecto.md) · [/docs/install](/docs/install) | Instalación paso a paso |
| [supabase/README.md](./supabase/README.md) | SQL **001–016** en orden |

Rama sugerida: `stable/base-template`. Ejecuta `npm run build` antes de marcar una release de prueba.

## Qué incluye

- **Next.js** (App Router) + **TypeScript** + **Tailwind CSS** + **shadcn/ui**
- **Supabase Auth** con cookies (`@supabase/ssr`) y proxy de sesión
- Rutas públicas: `/`, `/login`, `/registro`
- Rutas privadas: `/dashboard`, `/perfil`, `/items`, `/admin`, `/admin/users`, `/admin/settings` (admin y superadmin)
- Rol **superadmin** y registro público configurable (`allow_public_registration`) — Fase 10A
- Módulo **`/admin/users`** (listado, roles, activar/desactivar y **crear usuarios con password temporal**) — Fases 10B.1–10C.1
- **`/perfil` → Seguridad**: cambio de contraseña propia (`auth.updateUser`, sin `service_role`) — Fase 10C.2
- **Cambio obligatorio** tras alta con password temporal (`must_change_password`, bloqueo de rutas hasta `/perfil`) — Fase 10C.3
- **Reset de contraseña** por superadmin desde `/admin/users` (Admin API + `must_change_password`) — Fase 10D
- **Auditoría administrativa** en `/admin/audit` (usuarios, settings; sin contraseñas en logs) — Fase 10E
- **Filtros y búsqueda** en `/admin/users` y `/admin/audit` (search params en URL) — Fase 10F
- **Paginación** reutilizable (`page`, `perPage`) en módulos admin — Fase 10G
- **Exportación CSV** de usuarios y auditoría (filtros respetados, sin contraseñas) — Fase 10H
- **Catálogo centralizado de módulos** y activación desde `/admin/settings` — Fases 11A–11B
- **Navegación y dashboard dinámicos** según módulos activos — Fase 11C
- **Module guards** (bloqueo SSR de rutas y export CSV) — Fase 11D
- Tabla `public.profiles` con RLS y triggers
- Server Actions para actualizar perfil y contraseña
- Configuración híbrida: archivos + `public.site_settings`; branding, metadata, menú, `/items` y `/dashboard` en runtime (6C)
- Admins editan por pestañas (7D), previsualizan (7B), confirman cambios importantes (7C), configuran color de acento (8A) o restauran config en `/admin/settings`
- Color de acento runtime en dashboard, CRUD, sidebar y auth (`AccentButton`, CSS `--site-accent-color`) — Fase 8B
- Logo `BrandLogo` (inicial, URL o upload a Storage bucket `branding`; tamaño `logo_size` sm/md/lg/xl desde admin) — Fases 8C.1–8C.3
- Layout privado responsive (sidebar desktop + drawer móvil)
- **Guía de instalación y reutilización** — web en `/docs/install` y [docs/09-guia-instalacion-nuevo-proyecto.md](./docs/09-guia-instalacion-nuevo-proyecto.md) (Fase 9B)
- `lib/site-config.ts`, `lib/business-presets.ts`, `lib/business-config.ts`, `lib/site-settings.ts`
- **Presets por negocio** (`beauty_salon`, `restaurant`, `ecommerce`) activados con `site.business.type`
- Formulario del CRUD `items` 100% dinámico desde `moduleFields.items` (labels y campos según preset)
- Documentación en `docs/`
- Sin componentes demo del starter (tutoriales, hero, deploy button, etc.)

### Rutas legacy (compatibilidad)

| Ruta antigua | Redirige a |
|--------------|------------|
| `/auth/login` | `/login` |
| `/auth/sign-up` | `/registro` |
| `/protected` | `/dashboard` |

## Requisitos

- Node.js 18+
- Cuenta en [Supabase](https://supabase.com)
- (Opcional) Cuenta en [Vercel](https://vercel.com) para despliegue

## Instalación

**Guía completa:** [Documentación web `/docs/install`](http://localhost:3000/docs/install) · [Markdown](./docs/09-guia-instalacion-nuevo-proyecto.md)

**Antes del primer cliente:** completa [docs/14-checklist-cierre-funcional.md](./docs/14-checklist-cierre-funcional.md) (instalación limpia + QA).

```bash
git clone <tu-repositorio>
cd mi-app
npm install
cp .env.example .env.local
```

Edita `.env.local` con las credenciales de tu proyecto Supabase (`NEXT_PUBLIC_*` y, para crear usuarios desde `/admin/users`, `SUPABASE_SERVICE_ROLE_KEY` **solo servidor** — ver `.env.example`).

## Configuración de Supabase

1. Crea un proyecto en [database.new](https://database.new).
2. Copia **Project URL** y **publishable / anon key** a `.env.local`.
3. En **Authentication → URL Configuration**, configura:
   - Site URL: tu dominio de producción (o `http://localhost:3000` en local)
   - Redirect URLs: `http://localhost:3000/**`, `https://tu-dominio.vercel.app/**`
4. Ejecuta los SQL en orden: [supabase/README.md](./supabase/README.md) (**001** al **016**). Guía de perfiles: [docs/02-supabase.md](./docs/02-supabase.md).
5. Módulo CRUD `/items`: scripts `002` y `003` — [docs/06-crud-items.md](./docs/06-crud-items.md).
6. Configuración global en DB: scripts `004`–`016` — [docs/08-admin-settings.md](./docs/08-admin-settings.md).
7. Promover primer **superadmin** y revisar registro público — [docs/10-superadmin-y-registro-publico.md](./docs/10-superadmin-y-registro-publico.md).

## Desarrollo local

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Personalizar la plantilla

Edita **`lib/site-config.ts`** (identidad) y el preset en **`lib/business-presets.ts`** (o cambia `business.type`):

```ts
export const site = {
  appName: "Mi Tienda",
  appDescription: "Tu tienda online de zapatos",
  appUrl: "...",
  dashboardTitle: "Panel",
  defaultRole: "user",
};
```

Las rutas principales están en **`lib/routes.ts`**. No cambies las URLs sin actualizar también `lib/supabase/proxy.ts`.

Guía completa: [docs/04-como-adaptar-la-plantilla.md](./docs/04-como-adaptar-la-plantilla.md).

## Despliegue en Vercel

1. Sube el repositorio a GitHub.
2. Importa el proyecto en Vercel.
3. Añade las variables de entorno de Supabase (o usa la integración Supabase + Vercel).
4. Despliega y actualiza las Redirect URLs en Supabase con tu dominio de producción.

Detalle: [docs/03-deploy-vercel.md](./docs/03-deploy-vercel.md).

## Estructura del proyecto

```
app/
  (public)/          # Login, registro
  (app)/             # Dashboard, perfil (privado)
  auth/              # Callbacks Supabase (confirm, reset, etc.)
  page.tsx           # Landing pública
components/
  auth/              # Formularios y botones de sesión
  layout/            # Header, sidebar, footer
  profile/           # Formulario de perfil
  items/             # CRUD genérico (molde para productos, eventos, etc.)
  shared/            # Componentes reutilizables (PageHeader, etc.)
  ui/                # shadcn/ui
lib/
  site-config.ts         # Marca, URL, business.type
  business-presets.ts    # Textos y campos por tipo de negocio
  business-config.ts     # Resuelve preset activo → site, modules, moduleFields
  site.ts                # Reexporta site resuelto
  modules/             # Catálogo centralizado (11A)
  modules.ts             # Reexporta textos del módulo items
  module-fields.ts       # Campos síncronos (compat)
  runtime-business.ts    # Módulos y navegación runtime
  routes.ts              # Hrefs y menú síncrono (labels items en runtime)
  supabase/          # Clientes (no modificar sin necesidad)
types/               # Tipos TypeScript
supabase/
  README.md                          # Orden de ejecución de migraciones
  001-profiles-and-roles.sql
  002-items.sql
  003-items-price-duration.sql
  004-site-settings.sql
  005-site-settings-accent-color.sql
  006-site-settings-logo-image-url.sql
  007-site-settings-logo-size.sql
  008-branding-storage-policies.sql
  009-superadmin-and-registration-settings.sql
  010-admin-users-list.sql
  011-user-role-management.sql
  012-user-active-status.sql
docs/                # Documentación
```

## Scripts

| Comando        | Descripción              |
|----------------|--------------------------|
| `npm run dev`  | Servidor de desarrollo   |
| `npm run build`| Build de producción      |
| `npm run start`| Servidor de producción   |
| `npm run lint` | ESLint                   |

## Documentación

- [01 — Configuración](./docs/01-configuracion.md)
- [02 — Supabase](./docs/02-supabase.md)
- [03 — Deploy en Vercel](./docs/03-deploy-vercel.md)
- [04 — Cómo adaptar la plantilla](./docs/04-como-adaptar-la-plantilla.md)
- [05 — Roles user / admin](./docs/05-roles.md)
- [06 — CRUD Items (molde genérico)](./docs/06-crud-items.md)
- [07 — Presets por tipo de negocio](./docs/07-business-presets.md)
- [08 — Admin configuración (tabs, preview, confirmación)](./docs/08-admin-settings.md)
- [09 — Guía instalación nuevo proyecto](./docs/09-guia-instalacion-nuevo-proyecto.md) · **Web:** [/docs/install](/docs/install)
- [10 — Superadmin y registro público](./docs/10-superadmin-y-registro-publico.md)
- [11 — Módulo usuarios `/admin/users`](./docs/11-modulo-usuarios.md)
- [12 — Auditoría administrativa `/admin/audit`](./docs/12-auditoria-administrativa.md)
- [13 — Módulos y arquitectura (11A–11D)](./docs/13-modulos-y-arquitectura.md)
- [14 — Checklist cierre funcional (base estable)](./docs/14-checklist-cierre-funcional.md)

## Licencia

Uso libre para tus proyectos. Basado en la plantilla oficial [with-supabase](https://github.com/vercel/next.js/tree/canary/examples/with-supabase) de Next.js.
