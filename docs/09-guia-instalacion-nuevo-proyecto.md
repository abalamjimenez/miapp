# Guía de instalación y nuevo proyecto (Fase 9B)

Documentación técnica para clonar, configurar y desplegar la plantilla base en un **proyecto nuevo** o para un **cliente comercial**.

**Experiencia web (recomendada):** [http://localhost:3000/docs/install](/docs/install) — navegación lateral responsive, anchors y copiar código.

**Cierre funcional (base estable):** antes de implementar un negocio nuevo, completa [14-checklist-cierre-funcional.md](./14-checklist-cierre-funcional.md) (instalación limpia, QA funcional/responsive, Supabase/Vercel, guía `beauty_salon`).

---

## 1. Introducción

Esta plantilla está pensada para **reutilización**:

- Next.js App Router + Supabase (Auth SSR, Server Actions, RLS)
- Roles `user` / `admin`
- Branding y presets de negocio en **runtime**
- Configuración híbrida **archivo + `site_settings`**
- CRUD dinámico (`/items`), admin settings avanzado, Storage para logos, layout móvil responsive

**Repositorio privado:** por el potencial comercial, mantén el repo privado y crea **un proyecto separado por cliente** (Git, Supabase, Vercel, bucket Storage).

---

## 2. Requisitos

| Herramienta / cuenta | Uso |
|----------------------|-----|
| Node.js 18+ y npm | Desarrollo local y build |
| Git | Control de versiones |
| GitHub (u otro) | Repositorio privado recomendado |
| [Supabase](https://supabase.com) | Auth, DB, Storage |
| [Vercel](https://vercel.com) | Deploy (opcional pero recomendado) |

---

## 3. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO_PRIVADO nombre-del-proyecto
cd nombre-del-proyecto
npm install
cp .env.example .env.local
```

**Estrategias:**

- Repositorio **privado** como plantilla maestra.
- **Fork** o copia por cliente; no mezclar producción de varios clientes en la misma rama.
- Rama sugerida: `stable/base-template` + ramas por implementación.

---

## 4. Variables de entorno

Edita `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Solo servidor (Fase 10C.1 — crear usuarios en /admin/users). Sin NEXT_PUBLIC_.
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

| Entorno | `NEXT_PUBLIC_APP_URL` |
|---------|------------------------|
| Local | `http://localhost:3000` |
| Vercel | `https://tu-dominio.vercel.app` |

La clave pública es la **anon / publishable key** en Supabase → Settings → API.

La **service_role** es secreta: úsala solo en el servidor (`lib/supabase/admin.ts`). No la expongas al navegador ni la subas a repositorios públicos. Detalle: [11-modulo-usuarios.md](./11-modulo-usuarios.md#crear-usuarios--password-temporal-10c1).

---

## 5. Crear proyecto Supabase

1. Crea un proyecto nuevo en [database.new](https://database.new).
2. Copia **Project URL** y **publishable / anon key** al `.env.local`.
3. **Authentication → URL Configuration:**
   - Site URL: `http://localhost:3000` (o tu dominio)
   - Redirect URLs: `http://localhost:3000/**`, `https://tu-dominio.vercel.app/**`

Guía de perfiles: [02-supabase.md](./02-supabase.md).

---

## 6. Ejecutar SQL en orden

Para un proyecto **nuevo y vacío**, puedes ejecutar directamente **`supabase/install-full.sql`**.

Si prefieres revisar cada paso o estás actualizando una base existente, abre **`supabase/README.md`** y ejecuta en el **SQL Editor** de Supabase, **en este orden**:

```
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
013-force-temporary-password-change.sql
014-admin-audit-logs.sql
015-audit-logs-list-limit.sql
016-enabled-modules.sql
```

| # | Archivo | Depende de |
|---|---------|------------|
| 1 | `001-profiles-and-roles.sql` | — |
| 2 | `002-items.sql` | 001 |
| 3 | `003-items-price-duration.sql` | 002 |
| 4 | `004-site-settings.sql` | 001 |
| 5–7 | `005`–`007` (columnas settings) | 004 |
| 8 | `008-branding-storage-policies.sql` | 001 (+ bucket `branding`) |
| 9 | `009-superadmin-and-registration-settings.sql` | 001, 004 |
| 10–12 | `010`–`012` (módulo `/admin/users`) | 001, 009 |
| 13 | `013-force-temporary-password-change.sql` | 012 |
| 14 | `014-admin-audit-logs.sql` | 001 |
| 15 | `015-audit-logs-list-limit.sql` | 014 |
| 16 | `016-enabled-modules.sql` | 004 |

**Instalación mínima (solo auth):** solo el `001`.

**Plantilla completa recomendada:** `install-full.sql` o **001–016** sin saltar números.

**Proyectos existentes:** ejecuta solo los scripts que aún no aplicaste (son idempotentes).

---

## 7. Configurar Storage `branding`

En Supabase → **Storage**, crea el bucket **`branding`**:

- **Público** (lectura del logo en runtime)
- Límite recomendado: **2 MB**
- MIME: **image/***

Luego ejecuta **`008-branding-storage-policies.sql`** (RLS: lectura pública, escritura solo admin).

---

## 8. Ejecutar proyecto localmente

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

---

## 9. Crear primer usuario

1. Ve a **/registro** (o `/auth/sign-up`).
2. Completa el registro; el trigger de `001-profiles-and-roles.sql` crea la fila en `public.profiles` con rol `user`.

---

## 10. Asignar rol admin o superadmin

1. Supabase → **Authentication → Users** → copia el **UUID**.
2. SQL Editor (primer operador recomendado: **superadmin**):

```sql
update public.profiles
set role = 'superadmin'
where id = 'USER_ID_AQUI';
```

O solo admin:

```sql
update public.profiles
set role = 'admin'
where id = 'USER_ID_AQUI';
```

3. Cierra sesión y vuelve a entrar.

Detalle: [05-roles.md](./05-roles.md) · [10-superadmin-y-registro-publico.md](./10-superadmin-y-registro-publico.md).

---

## 11. Entrar a `/admin/settings`

Como admin, configura:

- Nombre de app, descripción, URL
- Tipo de negocio (preset runtime)
- Slogan, color de acento
- Logo (URL manual o upload a Storage)
- Tamaño del logo (`sm` | `md` | `lg` | `xl`)

Guía completa: [08-admin-settings.md](./08-admin-settings.md).

---

## 12. Probar funcionalidades

Checklist resumido. **Lista completa:** [14-checklist-cierre-funcional.md](./14-checklist-cierre-funcional.md) (QA funcional, responsive, módulos 11D, deploy).

- [ ] Login y registro (si `allow_public_registration` está activo)
- [ ] Dashboard y sidebar (labels runtime)
- [ ] CRUD `/items` según preset
- [ ] `/perfil` y cambio de contraseña obligatorio (temporal)
- [ ] `/admin`, `/admin/users`, `/admin/audit`, `/admin/settings`
- [ ] Export CSV usuarios y auditoría
- [ ] Pestaña **Módulos**: desactivar audit/users y verificar guards (11D)
- [ ] Upload de logo y preview
- [ ] Responsive móvil (drawer) y desktop (sidebar)
- [ ] Reset de config a archivos
- [ ] `npm run build` sin errores

---

## 13. Deploy en Vercel

1. Importa el repositorio (proyecto **nuevo por cliente**).
2. Variables de entorno: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL` (URL de producción) y, si usas creación de usuarios desde admin, `SUPABASE_SERVICE_ROLE_KEY` (solo servidor).
3. Actualiza Redirect URLs en Supabase con el dominio de Vercel.
4. Despliega.

Guía: [03-deploy-vercel.md](./03-deploy-vercel.md).

---

## 14. Checklist de producción

- [ ] Auth y redirects correctos
- [ ] Usuario admin verificado
- [ ] `site_settings` y branding en runtime
- [ ] Logo en Storage accesible por URL pública
- [ ] RLS en `profiles`, `items`, `storage.objects`
- [ ] Layout responsive probado en móvil
- [ ] Variables de Vercel **no** compartidas con otro cliente

---

## 15. Arquitectura actual

| Capa | Descripción |
|------|-------------|
| Runtime branding | Logo, acento, metadata desde DB + archivos |
| Runtime presets | `beauty_salon`, `restaurant`, `ecommerce` |
| Módulos dinámicos | Campos y labels de `/items` desde preset |
| Config híbrida | `lib/site-config.ts` + `public.site_settings` |
| Accent system | CSS vars + `AccentButton`, nav activo |
| Storage branding | Bucket `branding` + upload admin |
| Layout privado | Sidebar desktop + drawer móvil |
| Admin settings | Tabs, preview local, confirmación al guardar |

---

## 16. Recomendaciones comerciales

- Mantén el **repositorio privado**.
- **Un proyecto Supabase por cliente.**
- **Un proyecto Vercel por cliente.**
- **No compartas** buckets Storage entre clientes.
- Rama `stable/base-template` + ramas por implementación.
- Documenta cambios específicos del cliente fuera del core de la plantilla.

---

## 17. Futuras extensiones

Módulos que puedes añadir sobre la base:

- Citas / agenda
- Ecommerce avanzado
- Inventario
- Analytics
- Multi-tenant
- Facturación

---

## Enlaces rápidos

| Recurso | Ubicación |
|---------|-----------|
| Guía web | `/docs/install` |
| SQL orden | `supabase/README.md` |
| **Checklist cierre / QA** | [14-checklist-cierre-funcional.md](./14-checklist-cierre-funcional.md) |
| Supabase | [02-supabase.md](./02-supabase.md) |
| Roles | [05-roles.md](./05-roles.md) |
| Admin settings | [08-admin-settings.md](./08-admin-settings.md) |
| Deploy | [03-deploy-vercel.md](./03-deploy-vercel.md) |
| Superadmin / registro | [10-superadmin-y-registro-publico.md](./10-superadmin-y-registro-publico.md) |
