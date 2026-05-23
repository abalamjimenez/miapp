import { AuditFilters } from "@/components/audit/audit-filters";
import { AuditLogTable } from "@/components/audit/audit-log-table";
import { PaginationControls } from "@/components/admin/pagination-controls";
import { PageHeader } from "@/components/shared/page-header";
import {
  applyAuditListFilters,
  buildAuditListHref,
  hasActiveAuditListFilters,
  parseAuditListFilters,
} from "@/lib/audit/audit-list-filters";
import { listAdminAuditLogs } from "@/lib/audit/list-admin-audit-logs";
import { requireAdmin } from "@/lib/auth/get-current-profile";
import { requireEnabledModule } from "@/lib/modules/module-guards";
import { paginateItems } from "@/lib/pagination/paginate-items";
import { parsePaginationSearchParams } from "@/lib/pagination/pagination-search-params";
import { routes } from "@/lib/routes";
import { Suspense } from "react";

type SearchParams = Record<string, string | string[] | undefined>;

function AdminAuditFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-48 rounded bg-muted" />
      <div className="h-24 rounded-lg border bg-muted/40" />
      <div className="h-64 rounded-lg border bg-muted/40" />
    </div>
  );
}

type AdminAuditContentProps = {
  searchParams: Promise<SearchParams>;
};

async function AdminAuditContent({ searchParams }: AdminAuditContentProps) {
  const params = await searchParams;
  const filters = parseAuditListFilters(params);
  const pagination = parsePaginationSearchParams(params);
  await requireAdmin();
  await requireEnabledModule("audit");
  const { logs: allLogs } = await listAdminAuditLogs();
  const filteredLogs = applyAuditListFilters(allLogs, filters);
  const paginated = paginateItems(
    filteredLogs,
    pagination.page,
    pagination.perPage,
  );
  const hasFilters = hasActiveAuditListFilters(filters);

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <PageHeader
        title={routes.adminAudit.label}
        description="Historial de acciones administrativas con filtros y paginación por URL."
      />

      <AuditFilters
        filters={filters}
        pagination={pagination}
        filteredCount={filteredLogs.length}
        fetchedCount={allLogs.length}
      />

      {filteredLogs.length === 0 ? (
        <p className="text-sm text-muted-foreground rounded-lg border border-dashed px-4 py-8 text-center">
          {hasFilters
            ? "Ningún registro coincide con los filtros actuales."
            : "Aún no hay registros de auditoría."}
        </p>
      ) : (
        <>
          <AuditLogTable logs={paginated.items} />
          <PaginationControls
            pagination={{
              page: paginated.page,
              perPage: paginated.perPage,
            }}
            totalItems={paginated.totalItems}
            rangeStart={paginated.rangeStart}
            rangeEnd={paginated.rangeEnd}
            totalPages={paginated.totalPages}
            noun={paginated.totalItems === 1 ? "registro" : "registros"}
            buildHref={(next) => buildAuditListHref(filters, next)}
          />
        </>
      )}
    </div>
  );
}

type AdminAuditPageProps = {
  searchParams: Promise<SearchParams>;
};

export default function AdminAuditPage({ searchParams }: AdminAuditPageProps) {
  return (
    <Suspense fallback={<AdminAuditFallback />}>
      <AdminAuditContent searchParams={searchParams} />
    </Suspense>
  );
}
