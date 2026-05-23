import { ADMIN_AUDIT_ACTIONS } from "@/lib/audit/admin-audit-actions";
import { createAdminAuditLog } from "@/lib/audit/admin-audit-log";
import { requireAdminForExport } from "@/lib/auth/require-admin-export";
import { requireEnabledModuleForExport } from "@/lib/modules/module-guards";
import { searchParamsToRecord } from "@/lib/csv/create-csv";
import { createUsersCsvResponse } from "@/lib/csv/export-users-csv";
import { listAdminUsers } from "@/lib/users/list-admin-users";
import {
  applyUserListFilters,
  parseUserListFilters,
  type UserListFilters,
} from "@/lib/users/user-list-filters";
import type { NextRequest } from "next/server";

function userFiltersMetadata(filters: UserListFilters) {
  return {
    q: filters.q || undefined,
    role: filters.role !== "all" ? filters.role : undefined,
    active: filters.active !== "all" ? filters.active : undefined,
    password: filters.password !== "all" ? filters.password : undefined,
  };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminForExport();
  if (!auth.ok) {
    return auth.response;
  }

  const moduleAuth = await requireEnabledModuleForExport("users");
  if (!moduleAuth.ok) {
    return moduleAuth.response;
  }

  const params = searchParamsToRecord(request.nextUrl.searchParams);
  const filters = parseUserListFilters(params);
  const { users: allUsers } = await listAdminUsers();
  const filteredUsers = applyUserListFilters(allUsers, filters);

  void createAdminAuditLog({
    action: ADMIN_AUDIT_ACTIONS.USERS_EXPORTED,
    targetType: "users_export",
    metadata: {
      filters: userFiltersMetadata(filters),
      result_count: filteredUsers.length,
    },
  });

  return createUsersCsvResponse(filteredUsers);
}
