# Checklist de cierre funcional — base estable para pruebas

**Versión congelada:** plantilla base tras Fases **6C–11D** (runtime, admin, usuarios, auditoría, módulos, guards).

**Objetivo de esta fase:** no añadir features nuevas. Validar **instalación desde cero** y **QA** antes de implementar el primer negocio real (p. ej. salón de belleza).

**Rama sugerida:** `stable/base-template` (o tag `v0-base-stable`).

---

## 1. Features congeladas (alcance actual)

### Core y auth

- [ ] Next.js App Router + TypeScript + Tailwind + shadcn/ui
- [ ] Supabase Auth (cookies, proxy de sesión)
- [ ] Rutas públicas: `/`, `/login`, `/registro`
- [ ] Rutas privadas: `/dashboard`, `/perfil`, `/items`
- [ ] Perfil: edición de datos y cambio de contraseña propia
- [ ] `must_change_password`: bloqueo hasta cambiar temporal en `/perfil`
- [ ] Roles: `user`, `admin`, `superadmin`
- [ ] Registro público configurable (`allow_public_registration`)

### Runtime y branding

- [ ] Config híbrida: `lib/site-config.ts` + `public.site_settings`
- [ ] Presets: `beauty_salon`, `restaurant`, `ecommerce`
- [ ] Branding runtime: logo, slogan, acento, metadata
- [ ] Bucket Storage `branding` + upload desde admin
- [ ] Layout privado: sidebar desktop + drawer móvil
- [ ] Framer Motion (entradas suaves en login, dashboard, home)

### Admin

- [ ] `/admin`, `/admin/settings` (tabs, preview, confirmación)
- [ ] `/admin/users`: listado, filtros URL, paginación, roles, activar/desactivar
- [ ] Crear usuarios con password temporal (`SUPABASE_SERVICE_ROLE_KEY`)
- [ ] Reset password temporal por superadmin
- [ ] `/admin/audit`: listado, filtros, paginación
- [ ] Export CSV usuarios y auditoría (filtros respetados, sin contraseñas en CSV)

### Módulos (11A–11D)

- [ ] Catálogo centralizado (`lib/modules/modules-catalog.ts`)
- [ ] `enabled_modules` en DB + pestaña **Módulos** en settings
- [ ] Sidebar y dashboard según módulos activos (11C)
- [ ] Guards SSR + export 403 si módulo desactivado (11D)

### Fuera de alcance (no probar como bug)

- Citas, sucursales (`branches`), inventario avanzado, billing, multi-tenant
- Permisos granulares por módulo más allá de rol admin/superadmin
- Nuevos presets de negocio sin definirlos en código

---

## 2. Checklist — instalación limpia desde cero

Usar un **proyecto Supabase vacío** y clon fresco del repo.

### Repositorio y entorno local

- [ ] `git clone` del repo (rama estable acordada)
- [ ] `npm install` sin errores
- [ ] `cp .env.example .env.local` y rellenar variables (sección 3)
- [ ] `npm run build` pasa en máquina limpia
- [ ] `npm run dev` arranca sin errores de env en consola

### Supabase — SQL (orden obligatorio)

Ejecutar **001 → 016** en SQL Editor. Lista oficial: [supabase/README.md](../supabase/README.md).

- [ ] `001-profiles-and-roles.sql`
- [ ] `002-items.sql`
- [ ] `003-items-price-duration.sql`
- [ ] `004-site-settings.sql`
- [ ] `005-site-settings-accent-color.sql`
- [ ] `006-site-settings-logo-image-url.sql`
- [ ] `007-site-settings-logo-size.sql`
- [ ] `008-branding-storage-policies.sql` (tras crear bucket, sección 4)
- [ ] `009-superadmin-and-registration-settings.sql`
- [ ] `010-admin-users-list.sql`
- [ ] `011-user-role-management.sql`
- [ ] `012-user-active-status.sql`
- [ ] `013-force-temporary-password-change.sql`
- [ ] `014-admin-audit-logs.sql`
- [ ] `015-audit-logs-list-limit.sql`
- [ ] `016-enabled-modules.sql`

### Verificación post-SQL

- [ ] Tablas: `profiles`, `items`, `site_settings`, `admin_audit_logs`
- [ ] Columnas esperadas en `site_settings` (incl. `enabled_modules`, `allow_public_registration`)
- [ ] Funciones RPC admin presentes (listado usuarios, audit, etc.)
- [ ] RLS habilitado en tablas sensibles

---

## 3. Variables de entorno

| Variable | Obligatoria | Uso |
|----------|-------------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sí | Anon / publishable key |
| `NEXT_PUBLIC_APP_URL` | Recomendada | Metadata, enlaces absolutos (local o Vercel) |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí* | Crear usuarios desde `/admin/users` (*solo servidor) |

- [ ] `.env.local` completo en desarrollo
- [ ] **Nunca** `NEXT_PUBLIC_` en service_role
- [ ] Mismas variables (con valores de prod) en Vercel al desplegar
- [ ] Redirect URLs en Supabase incluyen local y dominio de producción

---

## 4. Bucket Storage `branding`

- [ ] Bucket **`branding`** creado en Supabase Storage
- [ ] **Público** (lectura del logo en runtime)
- [ ] Límite ~2 MB, MIME `image/*`
- [ ] Script **`008-branding-storage-policies.sql`** ejecutado
- [ ] Upload desde `/admin/settings` → logo visible en sidebar y auth
- [ ] URL pública del objeto abre en navegador incógnito

---

## 5. Checklist QA — funcional

### Auth y sesión

- [ ] Registro en `/registro` crea fila en `profiles`
- [ ] Login en `/login` → redirección a `/dashboard`
- [ ] Logout funciona
- [ ] Usuario desactivado no accede (si aplica)
- [ ] Usuario con `must_change_password` solo llega a `/perfil` hasta cambiar contraseña
- [ ] Tras cambio de contraseña, acceso normal al resto de rutas
- [ ] Con `allow_public_registration = false`, `/registro` bloqueado

### Roles

- [ ] `user` no ve menú admin
- [ ] `admin` ve admin + settings; no cambia roles (según reglas actuales)
- [ ] `superadmin` gestiona usuarios, roles y reset password

### Dashboard y `/items`

- [ ] Dashboard muestra copy según preset de negocio
- [ ] CRUD `/items`: crear, editar, listar, eliminar (propios datos RLS)
- [ ] Labels de items = preset (p. ej. «Servicios» en `beauty_salon`)

### Admin — usuarios

- [ ] `/admin/users` carga listado
- [ ] Filtros en URL (`q`, `role`, `active`, `password`) funcionan
- [ ] Paginación `page` / `perPage`
- [ ] Crear usuario con password temporal (superadmin)
- [ ] Cambio de rol / activar-desactivar según permisos
- [ ] Export CSV respeta filtros; sin columnas de contraseña

### Admin — auditoría

- [ ] `/admin/audit` carga logs
- [ ] Filtros y paginación en URL
- [ ] Export CSV respeta filtros
- [ ] Logs de settings/users/export sin datos sensibles

### Admin — settings

- [ ] Guardar configuración persiste en `site_settings`
- [ ] Vista previa lateral reacciona antes de guardar
- [ ] Confirmación en cambios importantes (p. ej. `business_type`)
- [ ] Reset a archivos elimina fila DB (si existe)
- [ ] Pestaña **Módulos**: activar/desactivar y guardar

### Módulos (11B–11D)

- [ ] Desactivar **Auditoría** → desaparece del menú y dashboard
- [ ] `/admin/audit` redirige con aviso (`module_disabled`)
- [ ] `/admin/audit/export` → 403
- [ ] Desactivar **Usuarios** → mismo comportamiento en rutas users
- [ ] **Configuración** e **items** siguen accesibles (required)
- [ ] Tras reactivar módulo, rutas vuelven a funcionar

---

## 6. Checklist QA — responsive

Probar en **móvil real** o DevTools (≤ 390px) y **desktop** (≥ 1024px).

| Área | Móvil | Desktop |
|------|-------|---------|
| Landing `/` | [ ] | [ ] |
| Login / registro | [ ] | [ ] |
| Drawer menú privado | [ ] | N/A |
| Sidebar fijo | N/A | [ ] |
| Dashboard | [ ] | [ ] |
| `/items` formulario y tabla | [ ] | [ ] |
| `/admin/users` tabla y filtros | [ ] | [ ] |
| `/admin/audit` | [ ] | [ ] |
| `/admin/settings` tabs + preview | [ ] | [ ] |
| `/docs/install` (si aplica) | [ ] | [ ] |

- [ ] Sin scroll horizontal roto en tablas (scroll contenedor OK)
- [ ] Botones y CTAs accesibles con pulgar
- [ ] Menú hamburguesa cierra al navegar

---

## 7. Checklist Supabase y Vercel

### Supabase

- [ ] Proyecto **dedicado** por cliente/producto
- [ ] Auth URL Configuration: Site URL + Redirect URLs correctos
- [ ] Email templates revisados (opcional)
- [ ] Backups / plan según necesidad del cliente
- [ ] No reutilizar service_role entre clientes

### Vercel

- [ ] Proyecto importado desde repo correcto
- [ ] Variables de entorno configuradas (sección 3)
- [ ] Build de deploy exitoso
- [ ] Dominio de producción en `NEXT_PUBLIC_APP_URL`
- [ ] Redirect URLs actualizadas en Supabase tras deploy
- [ ] Smoke test en producción: login, dashboard, admin, logo público

---

## 8. Guía — primer negocio `beauty_salon` (salón de belleza)

Implementación inicial **sin tocar la plantilla base** más allá de configuración.

### Paso 1 — Infraestructura

1. Clonar repo → rama `cliente/nombre-salon` (ejemplo).
2. Nuevo proyecto Supabase + Vercel.
3. Checklist **instalación limpia** (secciones 2–4) completo.

### Paso 2 — Identidad en archivos (fallback)

Editar **`lib/site-config.ts`**:

```ts
business: {
  type: "beauty_salon",
  name: "Nombre del salón",
  category: "Belleza y cuidado personal",
},
appName: "Nombre del salón",
// branding.logoText, appDescription, etc.
```

- [ ] `business.type` = `"beauty_salon"` (preset con Servicios, duración, precio)

### Paso 3 — Primer operador

1. Registro o creación manual del superadmin.
2. SQL: `update profiles set role = 'superadmin' where id = '...'`.
3. [ ] Login como superadmin.

### Paso 4 — Configuración en `/admin/settings`

| Pestaña | Acciones |
|---------|----------|
| General | Nombre app, URL, registro público on/off |
| Negocio | `beauty_salon`, nombre comercial |
| Branding | Logo, slogan, color acento (ej. `#ec4899`) |
| Módulos | Activar solo lo necesario (users, audit, settings; items obligatorio) |
| Presets | Verificar «Servicios» y campos (duración, precio, estado) |

- [ ] Guardar → branding visible en toda la app
- [ ] Opcional: desactivar registro público si solo staff crea cuentas

### Paso 5 — Datos iniciales

1. Crear 3–5 **servicios** en `/items` (ej. uñas, pestañas, corte).
2. Crear usuarios staff con password temporal si aplica.
3. [ ] Probar flujo: staff login → cambio password → usar app.

### Paso 6 — QA del cliente

- [ ] Ejecutar secciones **5** (funcional), **6** (responsive), **7** (deploy)
- [ ] Entregar credenciales y URL de producción
- [ ] Documentar overrides específicos del cliente fuera del core (notas en repo del cliente)

### Resultado esperado

- Menú lateral muestra **Servicios** (no «Productos» ni «Platillos»).
- Formulario items incluye **duración en minutos** y precio.
- Panel listo para operación diaria sin desarrollo adicional.

---

## 9. Criterio de «base estable»

Marcar como **lista para pruebas de instalación** cuando:

- [ ] Checklist **instalación limpia** (sección 2) ✓ en al menos 2 entornos (dev + staging)
- [ ] Checklist **QA funcional** (sección 5) ✓ sin bloqueantes
- [ ] Checklist **responsive** (sección 6) ✓ en móvil y desktop
- [ ] **Supabase/Vercel** (sección 7) ✓ en un deploy de prueba
- [ ] Guía **beauty_salon** (sección 8) probada una vez de punta a punta

**Bloqueantes:** auth roto, SQL incompleto, admin inaccesible, guards que bloquean módulos required, export CSV con datos sensibles.

---

## 10. Enlaces

| Recurso | Ubicación |
|---------|-----------|
| Guía instalación (web) | [/docs/install](/docs/install) |
| Guía instalación (MD) | [09-guia-instalacion-nuevo-proyecto.md](./09-guia-instalacion-nuevo-proyecto.md) |
| SQL | [supabase/README.md](../supabase/README.md) |
| Módulos 11A–11D | [13-modulos-y-arquitectura.md](./13-modulos-y-arquitectura.md) |
| Admin settings | [08-admin-settings.md](./08-admin-settings.md) |
| Deploy | [03-deploy-vercel.md](./03-deploy-vercel.md) |

---

## Registro de prueba (opcional)

| Fecha | Entorno | Ejecutó | Instalación | QA func. | QA resp. | Deploy | Notas |
|-------|---------|---------|-------------|----------|----------|--------|-------|
| | | | [ ] | [ ] | [ ] | [ ] | |
