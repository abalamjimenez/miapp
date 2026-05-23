import { ModuleDisabledAlert } from "@/components/modules/module-disabled-alert";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/get-current-profile";
import { parseModuleDisabledParam } from "@/lib/modules/module-guards";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { isModuleEnabled } from "@/lib/modules/module-visibility";
import { getModuleDisplayLabel } from "@/lib/modules/module-labels";
import { formatRoleLabel } from "@/types/roles";
import { routes, ROUTES } from "@/lib/routes";
import { Suspense } from "react";

type SearchParams = Record<string, string | string[] | undefined>;

function AdminFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-40 rounded bg-muted" />
      <div className="h-32 rounded-lg border bg-muted/50" />
    </div>
  );
}

type AdminContentProps = {
  searchParams: Promise<SearchParams>;
};

async function AdminContent({ searchParams }: AdminContentProps) {
  const params = await searchParams;
  const disabledModuleKey = parseModuleDisabledParam(params.module_disabled);

  const [profile, runtime] = await Promise.all([
    requireAdmin(),
    getRuntimeBusinessState(),
  ]);

  const showUsers = isModuleEnabled("users", runtime.resolvedEnabledModules);
  const showAudit = isModuleEnabled("audit", runtime.resolvedEnabledModules);
  const showSettings = isModuleEnabled(
    "settings",
    runtime.resolvedEnabledModules,
  );

  const moduleLinks: { href: string; label: string }[] = [];
  if (showUsers) {
    moduleLinks.push({
      href: ROUTES.ADMIN_USERS,
      label: getModuleDisplayLabel("users", runtime.itemsModule.label),
    });
  }
  if (showAudit) {
    moduleLinks.push({
      href: ROUTES.ADMIN_AUDIT,
      label: getModuleDisplayLabel("audit", runtime.itemsModule.label),
    });
  }
  if (showSettings) {
    moduleLinks.push({
      href: ROUTES.ADMIN_SETTINGS,
      label: getModuleDisplayLabel("settings", runtime.itemsModule.label),
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={routes.admin.label}
        description="Panel reservado para usuarios con rol admin o superadmin."
      />

      {disabledModuleKey ? (
        <ModuleDisabledAlert moduleKey={disabledModuleKey} />
      ) : null}

      <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm space-y-4">
        <p className="text-sm text-muted-foreground">
          Gestiona la instancia desde los módulos activos del menú lateral.
          {showUsers ? (
            <>
              {" "}
              El listado de cuentas está en{" "}
              <Link
                href={ROUTES.ADMIN_USERS}
                className="font-medium underline underline-offset-4"
              >
                {routes.adminUsers.label}
              </Link>
              .
            </>
          ) : null}
        </p>

        {moduleLinks.length > 0 ? (
          <ul className="flex flex-wrap gap-2 text-sm">
            {moduleLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex rounded-md border px-3 py-1.5 hover:bg-muted"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        <dl className="grid gap-3 text-sm sm:grid-cols-[140px_1fr]">
          <dt className="font-medium text-muted-foreground">Admin</dt>
          <dd>{profile.full_name ?? profile.email ?? profile.id}</dd>
          <dt className="font-medium text-muted-foreground">Email</dt>
          <dd>{profile.email ?? "—"}</dd>
          <dt className="font-medium text-muted-foreground">Rol</dt>
          <dd>{formatRoleLabel(profile.role)}</dd>
        </dl>
      </div>
    </div>
  );
}

type AdminPageProps = {
  searchParams: Promise<SearchParams>;
};

export default function AdminPage({ searchParams }: AdminPageProps) {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}
