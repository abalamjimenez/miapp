# Presets por tipo de negocio (Fase 5)

La plantilla adapta textos, campos y slogans según **`siteConfig.business.type`** en `lib/site-config.ts`.

## Cómo funciona

1. Defines el tipo de negocio en `lib/site-config.ts`:

```ts
business: {
  type: "restaurant", // beauty_salon | restaurant | ecommerce | …
  name: "Mi restaurante",
  category: "Restaurante",
},
```

2. `lib/business-config.ts` resuelve el preset desde `lib/business-presets.ts`.

3. Estos módulos leen la configuración activa (sin duplicar archivos):

| Export | Origen |
|--------|--------|
| `site.branding.slogan` | Preset (o override en `siteConfig.branding.slogan`) |
| `modules` | `lib/modules.ts` → preset |
| `moduleFields` | `lib/module-fields.ts` → preset |
| `routes.items.label` | `modules.items.label` |

La ruta técnica sigue siendo **`/items`** y la tabla **`public.items`**.

## Presets incluidos

| `business.type` | Menú CRUD | Campos destacados |
|-----------------|-----------|-------------------|
| `beauty_salon` | Servicios | precio, duración (min), estado |
| `restaurant` | Platillos | precio, categoría (solo UI) |
| `ecommerce` | Productos | precio, stock (solo UI) |

Tipos sin preset (`diary`, `music_group`, `admin_system`) usan **`beauty_salon`** como fallback hasta que añadas su bloque en `business-presets.ts`.

## Crear un preset nuevo

1. Añade la clave en `types/business.ts` → `BUSINESS_PRESET_KEYS`.

2. Copia un bloque en `lib/business-presets.ts`:

```ts
my_business: {
  branding: { slogan: "..." },
  modules: {
    items: {
      label: "Recursos",
      singularLabel: "Recurso",
      description: "...",
    },
  },
  fields: {
    items: [ /* ModuleFieldConfig[] */ ],
  },
},
```

3. Usa helpers compartidos (`itemPriceField`, `itemStatusField`) o define campos nuevos.

4. Cambia `siteConfig.business.type` a `"my_business"`.

5. Si un campo debe guardarse en Supabase: migración SQL + `types/item.ts` + Server Actions + `persisted: true`.

## Extender módulos y campos

- **Solo UI:** `persisted: false` en el campo del preset (ej. `category`, `stock`).
- **Persistido:** columna en `public.items`, `PERSISTED_ITEM_KEYS`, validación en `actions.ts`.
- **Textos derivados:** `createItemsModule()` en `business-config.ts` genera `createLabel`, `emptyTitle`, etc. desde `label` / `singularLabel`.

## Probar otro preset en local

En `lib/site-config.ts`:

```ts
business: { type: "restaurant", ... },
```

Reinicia `npm run dev`. El menú debe mostrar **Platillos** y el formulario labels de restaurante.

Para volver a NailsByShecc: `type: "beauty_salon"`.
