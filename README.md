# Plantilla base — Next.js + Supabase + Vercel

Plantilla **limpia y reutilizable** (sin contenido demo del starter original) para construir aplicaciones pequeñas y medianas: tiendas, restaurantes, portales de contenido, sistemas con roles, etc.

Incluye autenticación, área privada, perfil editable y despliegue en Vercel.

## Qué incluye

- **Next.js** (App Router) + **TypeScript** + **Tailwind CSS** + **shadcn/ui**
- **Supabase Auth** con cookies (`@supabase/ssr`) y proxy de sesión
- Rutas públicas: `/`, `/login`, `/registro`
- Rutas privadas: `/dashboard`, `/perfil`, `/items` (CRUD genérico), `/admin` (solo rol `admin`)
- Tabla `public.profiles` con RLS y triggers
- Server Action para actualizar perfil
- Configuración central en `lib/site.ts` y `lib/routes.ts`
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

```bash
git clone <tu-repositorio>
cd mi-app
npm install
cp .env.example .env.local
```

Edita `.env.local` con las credenciales de tu proyecto Supabase.

## Configuración de Supabase

1. Crea un proyecto en [database.new](https://database.new).
2. Copia **Project URL** y **publishable / anon key** a `.env.local`.
3. En **Authentication → URL Configuration**, configura:
   - Site URL: tu dominio de producción (o `http://localhost:3000` en local)
   - Redirect URLs: `http://localhost:3000/**`, `https://tu-dominio.vercel.app/**`
4. Ejecuta el SQL de perfiles: ver `supabase/profiles.sql` y la guía [docs/02-supabase.md](./docs/02-supabase.md).
5. (Opcional) Ejecuta `supabase/items.sql` para el módulo CRUD en `/items` — [docs/06-crud-items.md](./docs/06-crud-items.md).

## Desarrollo local

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Personalizar la plantilla

Edita **`lib/site.ts`**:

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
  site.ts            # Nombre, descripción, URLs
  routes.ts          # Constantes de rutas
  supabase/          # Clientes (no modificar sin necesidad)
types/               # Tipos TypeScript
supabase/
  profiles.sql       # Migración manual de perfiles
  items.sql          # Migración manual del CRUD Items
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

## Licencia

Uso libre para tus proyectos. Basado en la plantilla oficial [with-supabase](https://github.com/vercel/next.js/tree/canary/examples/with-supabase) de Next.js.
