import { ADMIN_AUDIT_ACTIONS } from "@/lib/audit/admin-audit-actions";
import { createAdminAuditLog } from "@/lib/audit/admin-audit-log";
import {
  applyAuditListFilters,
  parseAuditListFilters,
  type AuditListFilters,
} from "@/lib/audit/audit-list-filters";
import { listAdminAuditLogs } from "@/lib/audit/list-admin-audit-logs";
import { requireAdminForExport } from "@/lib/auth/require-admin-export";
import { requireEnabledModuleForExport } from "@/lib/modules/module-guards";
import { createAuditLogsCsvResponse } from "@/lib/csv/export-audit-csv";
import { searchParamsToRecord } from "@/lib/csv/create-csv";
import type { NextRequest } from "next/server";

function auditFiltersMetadata(filters: AuditListFilters) {
  return {
    q: filters.q || undefined,
    action: filters.action !== "all" ? filters.action : undefined,
    range: filters.range !== "all" ? filters.range : undefined,
  };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminForExport();
  if (!auth.ok) {
    return auth.response;
  }

  const moduleAuth = await requireEnabledModuleForExport("audit");
  if (!moduleAuth.ok) {
    return moduleAuth.response;
  }

  const params = searchParamsToRecord(request.nextUrl.searchParams);
  const filters = parseAuditListFilters(params);
  const { logs: allLogs } = await listAdminAuditLogs();
  const filteredLogs = applyAuditListFilters(allLogs, filters);

  void createAdminAuditLog({
    action: ADMIN_AUDIT_ACTIONS.AUDIT_EXPORTED,
    targetType: "audit_export",
    metadata: {
      filters: auditFiltersMetadata(filters),
      result_count: filteredLogs.length,
    },
  });

  return createAuditLogsCsvResponse(filteredLogs);
}
