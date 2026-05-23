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

## 2. Identidad de la instancia (`lib/site-config.ts`)

Marca, URL y **tipo de negocio** (activa un preset):

```ts
export const siteConfig = {
  appName: "NailsByShecc",
  appDescription: "...",
  business: {
    type: "beauty_salon", // restaurant | ecommerce | …
    name: "NailsByShecc",
    category: "Belleza y cuidado personal",
  },
  branding: { logoText: "NailsByShecc" },
};
```

`import { site } from "@/lib/site"` expone `site` ya resuelto (slogan del preset salvo override opcional en `branding.slogan`).

## 3. Presets de negocio (`lib/business-presets.ts`)

Textos del CRUD, campos del formulario y slogan por `business.type`:

| Tipo | Menú | Ejemplo de campos |
|------|------|-------------------|
| `beauty_salon` | Servicios | precio, duración, estado |
| `restaurant` | Platillos | precio, categoría (UI) |
| `ecommerce` | Productos | precio, stock (UI) |

`lib/modules.ts` y `lib/module-fields.ts` reexportan la configuración activa; no edites esos archivos para cambiar labels — edita el preset.

Ver [07-business-presets.md](./07-business-presets.md).

## 4. Rutas y navegación (`lib/routes.ts`)

Los `label` del menú para items se leen desde `modules.items`. Los `href` viven en `routes`:

```ts
routes.items.href // "/items" — no cambiar sin actualizar proxy
ROUTES.ITEMS      // mismo href, para Server Actions
```

Usa `ROUTES` para redirects. Si cambias un `href`, actualiza `lib/supabase/proxy.ts`.

## 5. Panel admin — vista de configuración (Fase 6A)

Ruta **`/admin/settings`** (solo `admin`): preview de configuración y origen **file** / **database**. Ver [08-admin-settings.md](./08-admin-settings.md).

## 6. Configuración híbrida en Supabase (6B.1 + 6B.2)

Tabla opcional `public.site_settings` (una fila). Si no existe fila, todo sale de `lib/site-config.ts` + presets.

- SQL: `supabase/004-site-settings.sql` (y migraciones `005`–`008` según [supabase/README.md](../supabase/README.md))
- Lectura: `getResolvedSiteConfig()` en `lib/site-settings.ts`
- Edición (admin): `/admin/settings` → `saveSiteSettings()` — ver [08-admin-settings.md](./08-admin-settings.md)
- Campo vacío al guardar = `null` en DB = fallback a archivos al leer
- Metadata y branding: `getRuntimeSiteBranding()`. Menú, `/items` y `/dashboard`: `getRuntimeBusinessState()` (6C)

## 5. Primer arranque

```bash
npm install
npm run dev
```

Sin variables de entorno verás avisos en layouts públicos; con Supabase configurado podrás registrar usuarios y acceder al dashboard.
