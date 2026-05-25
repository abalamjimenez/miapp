import { DocsCallout } from "@/components/docs/docs-callout";
import { DocsChecklist } from "@/components/docs/docs-checklist";
import { DocsCodeBlock } from "@/components/docs/docs-code-block";
import { DocsSection } from "@/components/docs/docs-section";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SQL_MIGRATION_FILES } from "@/lib/docs/install-guide-nav";
import Link from "next/link";

const cloneExample = `git clone URL_DEL_REPOSITORIO_PRIVADO nombre-del-proyecto
cd nombre-del-proyecto
npm install`;

const envExample = `NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Solo servidor — crear usuarios en /admin/users (sin NEXT_PUBLIC_)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`;

const adminSql = `update public.profiles
set role = 'admin'
where id = 'USER_ID_AQUI';`;

const superadminSql = `update public.profiles
set role = 'superadmin'
where id = 'USER_ID_AQUI';`;

const sqlOrderList = SQL_MIGRATION_FILES.map((f) => `supabase/${f}`).join("\n");

export function InstallGuideContent() {
  return (
    <article>
      <header className="mb-10 space-y-4 border-b border-border pb-10">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">Base estable</Badge>
          <Badge variant="outline">Fase 9B</Badge>
          <Badge variant="outline">Onboarding</Badge>
          <Badge variant="outline">Reutilizable</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Guía de instalación y nuevo proyecto
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Instala la plantilla desde cero, configura Supabase, despliega en Vercel y
          prepara un entorno listo para cada cliente o producto comercial.
        </p>
      </header>

      <DocsSection
        id="introduccion"
        title="Introducción"
        description="Plantilla base pensada para reutilización comercial y técnica."
      >
        <p>
          Esta plantilla combina <strong>Next.js App Router</strong>,{" "}
          <strong>Supabase</strong> (Auth, RLS, Storage), configuración híbrida
          archivo + base de datos, branding runtime, presets de negocio y un CRUD
          dinámico reutilizable.
        </p>
        <DocsCallout title="Repositorio privado" variant="tip">
          Se recomienda mantener el repositorio <strong>privado</strong> por su valor
          comercial. Para cada cliente o producto, crea un <strong>proyecto
          separado</strong> (repositorio, Supabase y Vercel independientes).
        </DocsCallout>
        <DocsCallout title="Cierre funcional" variant="info">
          Antes del primer cliente, completa el checklist en{" "}
          <span className="font-mono">docs/14-checklist-cierre-funcional.md</span>{" "}
          (instalación limpia, QA funcional/responsive, Supabase/Vercel y guía{" "}
          <span className="font-mono">beauty_salon</span>). Rama sugerida:{" "}
          <span className="font-mono">stable/base-template</span>.
        </DocsCallout>
      </DocsSection>

      <DocsSection id="requisitos" title="Requisitos">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Herramientas y cuentas</CardTitle>
          </CardHeader>
          <CardContent>
            <DocsChecklist
              items={[
                "Node.js 18+ y npm",
                "Git",
                "Cuenta GitHub (repositorio privado recomendado)",
                "Cuenta Supabase",
                "Cuenta Vercel (deploy)",
              ]}
            />
          </CardContent>
        </Card>
      </DocsSection>

      <DocsSection
        id="clonar-repositorio"
        title="Clonar el repositorio"
        description="Copia la plantilla sin mezclar clientes en el mismo repo de producción."
      >
        <DocsCodeBlock code={cloneExample} title="Terminal" />
        <DocsCallout variant="info">
          Puedes usar <strong>fork</strong>, <strong>template repository</strong> o
          duplicar el repo en una organización. Evita trabajar varios clientes en la
          misma rama de producción.
        </DocsCallout>
        <DocsCodeBlock
          code="cp .env.example .env.local"
          language="bash"
          title="Variables de ejemplo"
        />
      </DocsSection>

      <DocsSection
        id="variables-entorno"
        title="Variables de entorno"
        description="Archivo .env.local en desarrollo; mismas claves en Vercel en producción."
      >
        <DocsCodeBlock code={envExample} language="env" title=".env.local" />
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            <strong>Local:</strong> <code className="text-foreground">NEXT_PUBLIC_APP_URL=http://localhost:3000</code>
          </li>
          <li>
            <strong>Producción:</strong> URL pública de Vercel, p. ej.{" "}
            <code className="text-foreground">https://mi-cliente.vercel.app</code>
          </li>
          <li>
            La clave pública coincide con <strong>anon / publishable key</strong> en
            Supabase → Settings → API.
          </li>
          <li>
            <code className="text-foreground">SUPABASE_SERVICE_ROLE_KEY</code> es la{" "}
            <strong>service_role</strong> (solo servidor). Necesaria para crear usuarios
            desde <code className="text-foreground">/admin/users</code>. Nunca uses{" "}
            <code className="text-foreground">NEXT_PUBLIC_</code> ni la importes en el
            cliente.
          </li>
        </ul>
        <DocsCallout title="Secreto service_role" variant="warning">
          La service_role omite RLS. Solo debe usarse en Server Actions (
          <code className="text-foreground">lib/supabase/admin.ts</code>). No la subas a
          Git ni la expongas en el navegador.
        </DocsCallout>
      </DocsSection>

      <DocsSection
        id="supabase-proyecto"
        title="Crear proyecto Supabase"
        description="Un proyecto Supabase por cliente o producto."
      >
        <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
          <li>
            Crea un proyecto en{" "}
            <a
              href="https://database.new"
              className="text-foreground underline underline-offset-4"
              target="_blank"
              rel="noreferrer"
            >
              database.new
            </a>{" "}
            o el dashboard.
          </li>
          <li>Copia <strong>Project URL</strong> y <strong>anon / publishable key</strong>.</li>
          <li>
            En <strong>Authentication → URL Configuration</strong>, configura Site URL y
            Redirect URLs (<code className="text-foreground">http://localhost:3000/**</code>{" "}
            y tu dominio de producción).
          </li>
        </ol>
        <p className="text-muted-foreground">
          Detalle de auth en el repositorio:{" "}
          <span className="font-mono text-foreground/90">docs/02-supabase.md</span>
        </p>
      </DocsSection>

      <DocsSection
        id="sql-orden"
        title="Ejecutar SQL en orden"
        description="Migraciones numeradas en supabase/ — orden obligatorio en instalaciones nuevas."
      >
        <DocsCallout title="Orden oficial" variant="warning">
          Abre <span className="font-mono">supabase/README.md</span> y ejecuta cada script
          en el <strong>SQL Editor</strong> de Supabase, del <strong>001 al 016</strong>,
          sin saltar dependencias (plantilla completa).
        </DocsCallout>
        <DocsCallout title="Atajo para instalación nueva" variant="tip">
          Si el proyecto Supabase está vacío, también puedes ejecutar{" "}
          <span className="font-mono">supabase/install-full.sql</span>. Para upgrades o
          proyectos existentes, usa los archivos numerados individuales.
        </DocsCallout>
        <DocsCodeBlock code={sqlOrderList} language="text" title="Archivos SQL" />
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left">
                <th className="p-3 font-medium">#</th>
                <th className="p-3 font-medium">Archivo</th>
                <th className="p-3 font-medium">Depende de</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b">
                <td className="p-3">1</td>
                <td className="p-3 font-mono text-xs">001-profiles-and-roles.sql</td>
                <td className="p-3">—</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">2</td>
                <td className="p-3 font-mono text-xs">002-items.sql</td>
                <td className="p-3">001</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">3</td>
                <td className="p-3 font-mono text-xs">003-items-price-duration.sql</td>
                <td className="p-3">002</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">4</td>
                <td className="p-3 font-mono text-xs">004-site-settings.sql</td>
                <td className="p-3">001</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">5–7</td>
                <td className="p-3 font-mono text-xs">005–007 site-settings</td>
                <td className="p-3">004</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">8</td>
                <td className="p-3 font-mono text-xs">008-branding-storage-policies.sql</td>
                <td className="p-3">001 (+ bucket branding)</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">9</td>
                <td className="p-3 font-mono text-xs">009-superadmin-and-registration-settings.sql</td>
                <td className="p-3">001, 004</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">10–12</td>
                <td className="p-3 font-mono text-xs">010–012 admin/users</td>
                <td className="p-3">001, 009</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">13</td>
                <td className="p-3 font-mono text-xs">013-force-temporary-password-change.sql</td>
                <td className="p-3">012</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">14–15</td>
                <td className="p-3 font-mono text-xs">014–015 admin/audit</td>
                <td className="p-3">001 / 014</td>
              </tr>
              <tr>
                <td className="p-3">16</td>
                <td className="p-3 font-mono text-xs">016-enabled-modules.sql</td>
                <td className="p-3">004</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground">
          Instalación mínima (solo auth): solo el <span className="font-mono">001</span>.
          Instalación completa nueva: <span className="font-mono">install-full.sql</span>{" "}
          o scripts individuales. Detalle de cada script en{" "}
          <span className="font-mono">supabase/README.md</span>.
        </p>
      </DocsSection>

      <DocsSection
        id="storage-branding"
        title="Configurar Storage branding"
        description="Bucket público para logos subidos desde /admin/settings."
      >
        <p>
          En Supabase → <strong>Storage</strong>, crea el bucket{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">branding</code>:
        </p>
        <DocsChecklist
          items={[
            "Público (lectura pública del logo en runtime)",
            "Límite recomendado: 2 MB",
            "MIME permitidos: image/* (jpeg, png, webp, gif)",
          ]}
        />
        <p>
          Después ejecuta <span className="font-mono">008-branding-storage-policies.sql</span>{" "}
          para las políticas RLS (solo admin escribe).
        </p>
      </DocsSection>

      <DocsSection id="proyecto-local" title="Ejecutar proyecto localmente">
        <DocsCodeBlock code="npm run dev" title="Desarrollo" />
        <p>
          Abre{" "}
          <a
            href="http://localhost:3000"
            className="underline underline-offset-4"
            target="_blank"
            rel="noreferrer"
          >
            http://localhost:3000
          </a>
          . Verifica que no haya errores de variables de entorno en consola.
        </p>
      </DocsSection>

      <DocsSection id="primer-usuario" title="Crear primer usuario">
        <p>
          Regístrate en <strong>/registro</strong> (o <code>/auth/sign-up</code>). El trigger
          de <span className="font-mono">001-profiles-and-roles.sql</span> crea la fila en{" "}
          <code className="text-foreground">public.profiles</code> con rol{" "}
          <code className="text-foreground">user</code>.
        </p>
      </DocsSection>

      <DocsSection id="rol-admin" title="Asignar rol admin">
        <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
          <li>Supabase → Authentication → Users, copia el UUID.</li>
          <li>Ejecuta en SQL Editor:</li>
        </ol>
        <DocsCodeBlock code={adminSql} language="sql" title="SQL admin" />
        <p>Cierra sesión y vuelve a entrar para ver el menú de administración.</p>
      </DocsSection>

      <DocsSection
        id="superadmin-registro"
        title="Superadmin y registro público"
        description="Fase 10A — primer operador y cierre de /registro."
      >
        <DocsCallout title="Superadmin recomendado" variant="tip">
          Para el primer operador de la instancia, usa rol{" "}
          <span className="font-mono">superadmin</span> (mismos permisos que admin
          hoy).
        </DocsCallout>
        <DocsCodeBlock code={superadminSql} language="sql" title="SQL superadmin" />
        <p>
          Ejecuta también{" "}
          <span className="font-mono">009-superadmin-and-registration-settings.sql</span>.
        </p>
        <p>
          En <strong>/admin/settings → General</strong> puedes desactivar{" "}
          <strong>Permitir registro público</strong>. Bloquea{" "}
          <span className="font-mono">/registro</span> en UI y Server Action.
        </p>
        <p className="text-sm text-muted-foreground">
          Detalle: docs/10-superadmin-y-registro-publico.md en el repositorio.
        </p>
      </DocsSection>

      <DocsSection
        id="admin-settings"
        title="Entrar a /admin/settings"
        description="Configuración global con preview y confirmación de cambios importantes."
      >
        <p>
          Como admin, abre{" "}
          <Link href="/admin/settings" className="underline underline-offset-4 font-medium">
            /admin/settings
          </Link>{" "}
          y configura:
        </p>
        <DocsChecklist
          items={[
            "Nombre de la app y descripción",
            "Tipo de negocio (preset runtime)",
            "Slogan y color de acento",
            "Logo (URL o upload a Storage)",
            "Tamaño del logo (sm / md / lg / xl)",
            "Pestaña Módulos: activar/desactivar según el cliente",
          ]}
        />
      </DocsSection>

      <DocsSection id="probar-funcionalidades" title="Probar funcionalidades">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Checklist de validación</CardTitle>
            <CardDescription>
              Resumen antes de producción. Lista completa en{" "}
              <span className="font-mono">docs/14-checklist-cierre-funcional.md</span>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DocsChecklist
              items={[
                "Login, registro (si allow_public_registration) y logout",
                "must_change_password: bloqueo hasta cambiar en /perfil",
                "Dashboard y sidebar según preset y módulos activos",
                "CRUD /items según preset de negocio",
                "/admin, /admin/users, /admin/audit, /admin/settings",
                "Export CSV usuarios y auditoría (filtros respetados)",
                "Módulos: desactivar audit/users y verificar guards (11D)",
                "Upload de logo y preview en settings",
                "Responsive móvil (drawer) y desktop (sidebar)",
                "Reset de configuración a archivos",
                "npm run build sin errores",
              ]}
            />
          </CardContent>
        </Card>
      </DocsSection>

      <DocsSection id="deploy-vercel" title="Deploy en Vercel">
        <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
          <li>Importa el repositorio en Vercel (proyecto nuevo por cliente).</li>
          <li>
            Añade las variables{" "}
            <code className="text-foreground">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="text-foreground">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> y{" "}
            <code className="text-foreground">NEXT_PUBLIC_APP_URL</code> con la URL de
            producción y, si creas usuarios desde admin,{" "}
            <code className="text-foreground">SUPABASE_SERVICE_ROLE_KEY</code>.
          </li>
          <li>Actualiza Redirect URLs en Supabase con el dominio de Vercel.</li>
          <li>Despliega y ejecuta <code className="text-foreground">npm run build</code> localmente si quieres validar antes.</li>
        </ol>
        <p>Guía extendida: docs/03-deploy-vercel.md en el repositorio.</p>
      </DocsSection>

      <DocsSection id="checklist-produccion" title="Checklist de producción">
        <DocsChecklist
          items={[
            "Auth y redirects correctos en Supabase",
            "SQL 001–016 aplicado (o equivalente en proyecto existente)",
            "Al menos un superadmin verificado",
            "site_settings guardado y branding visible",
            "Upload de logo y URL pública del bucket branding",
            "RLS activo en profiles, items, audit y storage",
            "Layout responsive en móvil y desktop probado",
            "Variables de entorno en Vercel sin valores de otro cliente",
            "Smoke test en producción: login, dashboard, admin, logo público",
          ]}
        />
        <p className="mt-4 text-sm text-muted-foreground">
          QA detallado: <span className="font-mono">docs/14-checklist-cierre-funcional.md</span>{" "}
          (secciones 5–9).
        </p>
      </DocsSection>

      <DocsSection id="arquitectura" title="Arquitectura actual de la plantilla">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            "Runtime branding (logo, acento, metadata)",
            "Runtime business presets (beauty_salon, restaurant, ecommerce)",
            "Catálogo de módulos + enabled_modules (11A–11B)",
            "Navegación y dashboard según módulos (11C)",
            "Guards SSR y export 403 (11D)",
            "CRUD /items con campos dinámicos por preset",
            "Config híbrida archivo + DB",
            "Admin users, audit, export CSV, settings",
            "Storage branding + RLS",
            "Layout privado responsive (drawer móvil)",
          ].map((item) => (
            <Card key={item} className="shadow-sm">
              <CardContent className="p-4 text-sm font-medium">{item}</CardContent>
            </Card>
          ))}
        </div>
      </DocsSection>

      <DocsSection
        id="recomendaciones-comerciales"
        title="Recomendaciones comerciales"
      >
        <DocsCallout title="Modelo por cliente" variant="tip">
          <ul className="list-disc space-y-1 pl-4">
            <li>Repositorio privado + rama <span className="font-mono">stable/base-template</span></li>
            <li>Ramas por implementación o cliente</li>
            <li>Proyecto Supabase y Vercel <strong>por cliente</strong></li>
            <li>No compartir buckets Storage entre clientes</li>
            <li>Documentar cambios específicos fuera de la plantilla base</li>
          </ul>
        </DocsCallout>
      </DocsSection>

      <DocsSection id="futuras-extensiones" title="Futuras extensiones">
        <DocsCallout title="Versión congelada" variant="info">
          Esta base estable no añade features nuevas hasta validar instalación desde cero.
          Las extensiones siguientes son roadmap, no bugs si faltan hoy.
        </DocsCallout>
        <p className="text-muted-foreground">
          Roadmap de módulos opcionales (fuera del alcance actual):
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            "Citas",
            "Agenda",
            "Ecommerce avanzado",
            "Inventario",
            "Analytics",
            "Multi-tenant",
            "Facturación",
          ].map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      </DocsSection>
    </article>
  );
}
