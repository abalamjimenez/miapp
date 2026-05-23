import { CreateUserForm } from "@/components/users/create-user-form";
import { UserEmptyState } from "@/components/users/user-empty-state";
import { UsersFilters } from "@/components/users/users-filters";
import { UsersTable } from "@/components/users/users-table";
import { PaginationControls } from "@/components/admin/pagination-controls";
import { PageHeader } from "@/components/shared/page-header";
import { canManageUsers } from "@/lib/auth/permissions";
import { requireAdmin } from "@/lib/auth/get-current-profile";
import { requireEnabledModule } from "@/lib/modules/module-guards";
import { paginateItems } from "@/lib/pagination/paginate-items";
import { parsePaginationSearchParams } from "@/lib/pagination/pagination-search-params";
import { listAdminUsers } from "@/lib/users/list-admin-users";
import {
  applyUserListFilters,
  buildUserListHref,
  hasActiveUserListFilters,
  parseUserListFilters,
} from "@/lib/users/user-list-filters";
import { routes } from "@/lib/routes";
import { Suspense } from "react";

type SearchParams = Record<string, string | string[] | undefined>;

function AdminUsersFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-48 rounded bg-muted" />
      <div className="h-24 rounded-lg border bg-muted/40" />
      <div className="h-64 rounded-lg border bg-muted/40" />
    </div>
  );
}

type AdminUsersContentProps = {
  searchParams: Promise<SearchParams>;
};

async function AdminUsersContent({ searchParams }: AdminUsersContentProps) {
  const params = await searchParams;
  const filters = parseUserListFilters(params);
  const pagination = parsePaginationSearchParams(params);
  const profile = await requireAdmin();
  await requireEnabledModule("users");
  const { users: allUsers, total: totalCount } = await listAdminUsers();
  const filteredUsers = applyUserListFilters(allUsers, filters);
  const paginated = paginateItems(
    filteredUsers,
    pagination.page,
    pagination.perPage,
  );
  const manageUsers = canManageUsers(profile.role);
  const hasFilters = hasActiveUserListFilters(filters);

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <PageHeader
        title={routes.adminUsers.label}
        description="Crear cuentas (superadmin), roles, estado, filtros y paginación."
      />

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>
          Tu rol: <strong className="text-foreground">{profile.role}</strong>
        </span>
      </div>

      {manageUsers ? <CreateUserForm /> : null}

      <UsersFilters
        filters={filters}
        pagination={pagination}
        filteredCount={filteredUsers.length}
        totalCount={totalCount}
      />

      {filteredUsers.length === 0 ? (
        <UserEmptyState
          title={hasFilters ? "Sin resultados" : "Sin usuarios"}
          description={
            hasFilters
              ? "Ningún usuario coincide con los filtros actuales. Prueba otra búsqueda o limpia los filtros."
              : "No hay perfiles registrados o no tienes permiso para ver el listado. Ejecuta la migración 010-admin-users-list.sql si acabas de instalar el módulo."
          }
        />
      ) : (
        <>
          <UsersTable
            users={paginated.items}
            actorId={profile.id}
            canManageUsers={manageUsers}
          />
          <PaginationControls
            pagination={{
              page: paginated.page,
              perPage: paginated.perPage,
            }}
            totalItems={paginated.totalItems}
            rangeStart={paginated.rangeStart}
            rangeEnd={paginated.rangeEnd}
            totalPages={paginated.totalPages}
            noun={paginated.totalItems === 1 ? "usuario" : "usuarios"}
            buildHref={(next) => buildUserListHref(filters, next)}
          />
        </>
      )}
    </div>
  );
}

type AdminUsersPageProps = {
  searchParams: Promise<SearchParams>;
};

export default function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  return (
    <Suspense fallback={<AdminUsersFallback />}>
      <AdminUsersContent searchParams={searchParams} />
    </Suspense>
  );
}
