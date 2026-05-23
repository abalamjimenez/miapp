import { AuditLogTable } from "@/components/audit/audit-log-table";
import { PageHeader } from "@/components/shared/page-header";
import { listAdminAuditLogs } from "@/lib/audit/list-admin-audit-logs";
import { requireAdmin } from "@/lib/auth/get-current-profile";
import { routes } from "@/lib/routes";
import { Suspense } from "react";

function AdminAuditFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-48 rounded bg-muted" />
      <div className="h-64 rounded-lg border bg-muted/40" />
    </div>
  );
}

async function AdminAuditContent() {
  await requireAdmin();
  const { logs, total } = await listAdminAuditLogs();

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <PageHeader
        title={routes.adminAudit.label}
        description="Historial de acciones administrativas sensibles. Solo lectura; últimos 100 registros."
      />

      <p className="text-sm text-muted-foreground">
        <strong className="text-foreground">{total}</strong> registro
        {total === 1 ? "" : "s"}. Las contraseñas <strong>nunca</strong> se
        guardan en los logs.
      </p>

      <AuditLogTable logs={logs} />
    </div>
  );
}

export default function AdminAuditPage() {
  return (
    <Suspense fallback={<AdminAuditFallback />}>
      <AdminAuditContent />
    </Suspense>
  );
}
