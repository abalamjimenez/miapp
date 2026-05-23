import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/get-current-profile";
import { formatRoleLabel } from "@/types/roles";
import { routes, ROUTES } from "@/lib/routes";
import { Suspense } from "react";

function AdminFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-40 rounded bg-muted" />
      <div className="h-32 rounded-lg border bg-muted/50" />
    </div>
  );
}

async function AdminContent() {
  const profile = await requireAdmin();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={routes.admin.label}
        description="Panel reservado para usuarios con rol admin o superadmin."
      />

      <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm space-y-4">
        <p className="text-sm text-muted-foreground">
          Gestiona la instancia desde los módulos del menú lateral. El listado
          de cuentas está en{" "}
          <Link
            href={ROUTES.ADMIN_USERS}
            className="font-medium underline underline-offset-4"
          >
            {routes.adminUsers.label}
          </Link>
          .
        </p>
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

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminContent />
    </Suspense>
  );
}
