# Configuración inicial

## 1. Variables de entorno

Copia `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Variables requeridas:

| Variable | Descripción |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública (anon / publishable) |

Opcional:

| Variable | Descripción |
|----------|-------------|
| `NEXT_PUBLIC_APP_URL` | URL pública de la app (metadata, enlaces absolutos) |

## 2. Configuración de la app (`lib/site.ts`)

```ts
export const site = {
  appName: "MiApp",           // Nombre en header, landing, metadata
  appDescription: "...",      // Subtítulo y SEO
  appUrl: "...",              // URL base (producción o local)
  dashboardTitle: "Dashboard", // Título del panel privado
  defaultRole: "user",        // Rol por defecto en profiles (futuro)
};
```

## 3. Rutas (`lib/routes.ts`)

```ts
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/registro",
  DASHBOARD: "/dashboard",
  PROFILE: "/perfil",
};
```

Usa siempre `ROUTES` en componentes y formularios. Si cambias una ruta, actualiza también las listas en `lib/supabase/proxy.ts` (sin tocar la lógica de cookies).

## 4. Primer arranque

```bash
npm install
npm run dev
```

Sin variables de entorno verás avisos en layouts públicos; con Supabase configurado podrás registrar usuarios y acceder al dashboard.
