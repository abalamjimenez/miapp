# Módulo Items (CRUD genérico)

`Items` es un **molde reutilizable** para cualquier entidad que pertenezca a un usuario autenticado: productos, platillos, eventos, entradas de diario, canciones, servicios, publicaciones, etc.

## Qué incluye

| Pieza | Ubicación |
|-------|-----------|
| Tabla | `public.items` |
| SQL | `supabase/items.sql` |
| Tipos | `types/item.ts` |
| Página | `/items` → `app/(app)/items/page.tsx` |
| Server Actions | `app/(app)/items/actions.ts` |
| UI | `components/items/item-form.tsx`, `items-list.tsx` |

Cada fila tiene `user_id` y **RLS** garantiza que solo el dueño ve, crea, edita y borra sus registros.

## Ejecutar el SQL

1. Abre **Supabase → SQL Editor**.
2. Pega y ejecuta el contenido de **`supabase/items.sql`**.
3. Comprueba en **Table Editor** que existe `public.items`.

## Probar `/items`

1. `npm run dev` e inicia sesión.
2. En el sidebar, entra en **Items**.
3. Crea un item con título (y opcionalmente descripción y estado).
4. Edita un item desde **Editar**.
5. Elimina con **Eliminar**.
6. En Supabase Table Editor, verifica que `user_id` coincide con tu usuario.

Sin ejecutar el SQL verás errores al listar o guardar (tabla inexistente o permisos).

## Cómo adaptar a tu dominio

### 1. Renombrar concepto

| Items genérico | Ejemplo tienda | Ejemplo restaurante | Ejemplo diario |
|----------------|----------------|---------------------|----------------|
| `items` | `products` | `dishes` | `entries` |
| `title` | `name` | `name` | `title` |
| `description` | `description` | `ingredients` | `body` |

### 2. Pasos recomendados

1. Duplica `supabase/items.sql` → `supabase/products.sql` (ajusta columnas).
2. Duplica `types/item.ts` → `types/product.ts`.
3. Copia `app/(app)/items/` → `app/(app)/productos/`.
4. Copia `components/items/` → `components/products/`.
5. Añade `ROUTES.PRODUCTS` en `lib/routes.ts` y enlace en el sidebar.
6. Ajusta textos en formularios y `PageHeader`.

### 3. Campos extra

Añade columnas en SQL (precio, fecha, imagen, etc.) y:

- Actualiza el tipo TypeScript.
- Añade inputs en el formulario.
- Incluye campos en `insert` / `update` de las Server Actions.

### 4. Admin global

Si en el futuro los admins deben ver **todos** los items, crea políticas RLS adicionales con una función que lea `profiles.role = 'admin'` (ver [05-roles.md](./05-roles.md)).

## Seguridad

- `user_id` se toma siempre de la sesión en servidor (`getClaims().sub`), nunca del formulario.
- Las actions filtran por `.eq("user_id", userId)` además de RLS.
- No modifiques `lib/supabase/client.ts` / `server.ts` para este módulo.

## Estados

Valores por defecto en la app: `active`, `inactive`, `archived`. Puedes reducir o ampliar la lista en `types/item.ts` (`ITEM_STATUSES`).
