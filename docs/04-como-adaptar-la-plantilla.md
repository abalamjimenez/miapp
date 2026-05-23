# Cómo adaptar la plantilla a un caso real

Esta base sirve para distintos tipos de producto. No incluye módulos de negocio (productos, menús, eventos, etc.): tú los añades encima.

## Paso 1 — Identidad (`lib/site.ts`)

| Proyecto | `appName` | `appDescription` |
|----------|-----------|-------------------|
| Tienda de zapatos | Zapatería X | Catálogo y pedidos online |
| Restaurante | Restaurante Luna | Reservas y carta digital |
| Banda | Los Riffs | Eventos y merchandising |
| Diario personal | Mi Diario | Notas privadas por día |
| Producto orgánico | Huerta Verde | Suscripciones y entregas |

## Paso 2 — Rutas y navegación

- Mantén auth en `(public)` y el panel en `(app)`.
- Añade rutas nuevas en `lib/routes.ts` y enlázalas en `components/layout/app-sidebar.tsx`.
- Ejemplo tienda: `ROUTES.PRODUCTS = "/productos"` y página en `app/(app)/productos/page.tsx`.

## Paso 3 — Base de datos

1. Crea tablas nuevas en Supabase (SQL Editor o migraciones).
2. Activa **RLS** en cada tabla.
3. Políticas por `auth.uid()` o por `profiles.role` si implementas roles.

`site.defaultRole` es el valor por defecto del campo `role` en `profiles`; puedes extenderlo a `admin`, `staff`, etc.

## Paso 4 — Módulos sugeridos (sin implementar aquí)

| Caso | Tablas / módulos típicos |
|------|---------------------------|
| Tienda | `products`, `orders`, `cart_items` |
| Restaurante | `menu_items`, `reservations`, `tables` |
| Música | `events`, `tracks`, `merch` |
| Diario | `entries`, `tags`, `mood` |
| Roles | `roles`, permisos en policies |

Coloca componentes de dominio en:

- `components/<modulo>/` — UI del módulo
- `app/(app)/<modulo>/` — páginas privadas
- `lib/data/<modulo>.ts` — consultas servidor

## Catálogo de módulos (Fase 11A)

La plantilla define módulos explícitos en **`lib/modules/modules-catalog.ts`** (`items`, `users`, `audit`, `settings`, `branches`).

Para añadir un módulo nuevo:

1. Regístralo en el catálogo con `key`, `category`, `availableIn` y `navigation`.
2. Crea rutas en `app/(app)/` y entradas en `lib/routes.ts`.
3. En fases futuras podrás activarlo/desactivarlo desde settings; hoy el sidebar no usa el catálogo aún.

Ver [13-modulos-y-arquitectura.md](./13-modulos-y-arquitectura.md).

## Paso 5 — Landing pública

Edita `app/page.tsx` o crea secciones en `components/shared/` (hero, features, CTA) usando `site.appName` y `site.appDescription`.

## Paso 6 — Rutas legacy (opcional)

La plantilla ya no incluye componentes demo del starter. Si quieres simplificar más:

- Elimina redirects en `app/auth/login`, `app/auth/sign-up`, `app/protected`.

## Checklist antes de producción

- [ ] SQL `001-profiles-and-roles.sql` ejecutado (ver [supabase/README.md](../supabase/README.md))
- [ ] Variables en Vercel
- [ ] Redirect URLs en Supabase
- [ ] `lib/site.ts` personalizado
- [ ] Prueba: registro → dashboard → perfil → logout
- [ ] `npm run build` sin errores
