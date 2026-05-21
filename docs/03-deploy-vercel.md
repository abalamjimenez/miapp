# Despliegue en Vercel

## Opción A — Integración Supabase + Vercel

1. Sube el repo a GitHub.
2. [vercel.com/new](https://vercel.com/new) → Importa el repositorio.
3. Usa el botón de integración **Supabase** del README original o conecta Supabase en el marketplace de Vercel.
4. Las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` se pueden inyectar automáticamente.

## Opción B — Variables manuales

En el proyecto de Vercel → **Settings → Environment Variables**:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=https://tu-app.vercel.app
```

Aplícalas a Production, Preview y Development según necesites.

## Después del deploy

1. Copia la URL de producción (ej. `https://mi-app.vercel.app`).
2. En Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://mi-app.vercel.app`
   - Añade `https://mi-app.vercel.app/**` a Redirect URLs.
3. Para previews: `https://*.vercel.app/**` (útil para PRs).

## Build

Vercel ejecuta `npm run build` por defecto. Comprueba localmente antes:

```bash
npm run build
npm run start
```

## Dominio propio

Añade el dominio en Vercel → **Domains** y actualiza las URLs en Supabase con el dominio final.
