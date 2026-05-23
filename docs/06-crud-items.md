# Módulo Items (CRUD genérico)

El módulo técnico **`items`** (tabla `public.items`, ruta `/items`) es un **molde reutilizable** para cualquier entidad por usuario: productos, platillos, eventos, entradas de diario, canciones, servicios, publicaciones, etc.

El **nombre visible y textos de UI** en `/items` vienen del **preset runtime** (`getRuntimeBusinessState()` según `site_settings` + archivos). `lib/modules.ts` y `lib/module-fields.ts` reexportan la versión **síncrona** (solo archivos) para compatibilidad:

```ts
export const modules = {
  items: {
    label: "Servicios",
    singularLabel: "Servicio",
    description: "Administra los servicios que ofrece tu negocio.",
    createLabel: "Nuevo servicio",
    editLabel: "Editar servicio",
    emptyTitle: "Aún no tienes servicios",
    emptyDescription: "Agrega tu primer servicio para comenzar.",
    tableTitle: "Listado de servicios",
    actions: {
      create: "Crear servicio",
      update: "Actualizar servicio",
      delete: "Eliminar servicio",
    },
  },
};
```

`lib/routes.ts` toma `label` y `singularLabel` del módulo para el menú lateral.

## Campos dinámicos (preset → `moduleFields`)

Define labels, tipos de input y placeholders en el preset (`fields.items`):

```ts
export const moduleFields = {
  items: [
    { name: "title", label: "Nombre del servicio", type: "text", persisted: true, ... },
    { name: "price", label: "Precio", type: "number", persisted: true, showInList: true, min: 0, step: 0.01, ... },
    { name: "duration_minutes", label: "Duración", type: "number", persisted: true, helperText: "Duración en minutos", ... },
    {
      name: "status",
      label: "Estado",
      type: "select",
      persisted: true,
      options: [
        { label: "Activo", value: "active" },
        { label: "Inactivo", value: "inactive" },
        { label: "Archivado", value: "archived" },
      ],
    },
  ],
};
```

- `persisted: true` → columna en `public.items` (Server Actions).
- `showInList: true` → visible en el listado de tarjetas (precio como `$350.00`, duración como `90 min`, vacío como `—`).
- `min` / `step` en campos `number` → atributos HTML del input.
- `type: "select"` + `options` → desplegable (ej. estado Activo / Inactivo / Archivado).

El formulario se renderiza con `moduleFields` runtime pasados como props a `item-form.tsx` → `dynamic-field-input.tsx`.

Cambia `business_type` en `/admin/settings` y recarga `/items`: verás labels distintos (Servicios / Platillos / Productos) sin tocar código.

## Qué incluye

| Pieza | Ubicación |
|-------|-----------|
| Tabla | `public.items` |
| SQL | `supabase/002-items.sql`, `003-items-price-duration.sql` |
| Tipos | `types/item.ts` |
| Página | `/items` → `app/(app)/items/page.tsx` |
| Server Actions | `app/(app)/items/actions.ts` |
| UI | `components/items/item-form.tsx`, `items-list.tsx` |

Cada fila tiene `user_id` y **RLS** garantiza que solo el dueño ve, crea, edita y borra sus registros.

## Ejecutar el SQL

1. Abre **Supabase → SQL Editor**.
2. Si es la primera vez: ejecuta **`supabase/002-items.sql`**.
3. Si ya tenías la tabla sin precio/duración: ejecuta **`supabase/003-items-price-duration.sql`**.

Orden general: [supabase/README.md](../supabase/README.md).
4. Comprueba en **Table Editor** columnas `price` y `duration_minutes`.

## Probar `/items`

1. `npm run dev` e inicia sesión.
2. En el sidebar, entra en **Servicios** (o el `routes.items.label` que hayas definido).
3. Crea un registro con título (y opcionalmente descripción, precio, duración en minutos y estado).
4. Edita desde **Editar**.
5. Elimina con **Eliminar**.
6. En Supabase Table Editor, verifica que `user_id` coincide con tu usuario.

Sin ejecutar el SQL verás errores al listar o guardar (tabla inexistente o permisos).

## Cómo adaptar a tu dominio

### 1. Cambiar tipo de negocio (rápido)

En `lib/site-config.ts` → `business.type: "restaurant"` (o edita el preset en `lib/business-presets.ts`). No hace falta tocar carpetas ni la tabla.

### 2. Renombrar concepto en base de datos (avanzado)

| Módulo técnico `items` | Ejemplo tienda | Ejemplo restaurante | Ejemplo diario |
|------------------------|----------------|---------------------|----------------|
| tabla `items` | `products` | `dishes` | `entries` |
| `title` | `name` | `name` | `title` |
| `description` | `description` | `ingredients` | `body` |

### 3. Pasos recomendados

1. Duplica `supabase/002-items.sql` → p. ej. `009-products.sql` (ajusta columnas y numera después del último script).
2. Duplica `types/item.ts` → `types/product.ts`.
3. Copia `app/(app)/items/` → `app/(app)/productos/`.
4. Copia `components/items/` → `components/products/`.
5. Añade `ROUTES.PRODUCTS` en `lib/routes.ts` y enlace en el sidebar.
6. Ajusta textos en formularios y `PageHeader`.

### 4. Campos extra

Para cada campo nuevo que deba guardarse en base de datos:

1. Migración SQL en `supabase/` (columna + constraints si aplica).
2. `types/item.ts` y `lib/module-fields.ts` (`persisted: true`).
3. `PERSISTED_ITEM_KEYS` en `lib/item-field-utils.ts`.
4. Lectura/validación en `app/(app)/items/actions.ts`.
5. Formato de listado en `formatItemFieldDisplayValue` si el valor no es texto plano.

Los labels visibles se cambian en el preset (`lib/business-presets.ts`) sin tocar rutas ni la tabla `items`. Ver [07-business-presets.md](./07-business-presets.md).

### 5. Admin global

Si en el futuro los admins deben ver **todos** los items, crea políticas RLS adicionales con una función que lea `profiles.role = 'admin'` (ver [05-roles.md](./05-roles.md)).

## Seguridad

- `user_id` se toma siempre de la sesión en servidor (`getClaims().sub`), nunca del formulario.
- Las actions filtran por `.eq("user_id", userId)` además de RLS.
- No modifiques `lib/supabase/client.ts` / `server.ts` para este módulo.

## Estados

Valores por defecto en la app: `active`, `inactive`, `archived`.

- **UI del formulario y listado:** edita `options` del campo `status` en `lib/module-fields.ts`.
- **Validación en servidor:** mantén sincronizado `ITEM_STATUSES` en `types/item.ts` con los `value` del select (las Server Actions rechazan valores fuera de esa lista).
