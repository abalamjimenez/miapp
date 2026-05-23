import { CreateUserForm } from "@/components/users/create-user-form";
import { UserEmptyState } from "@/components/users/user-empty-state";
import { UsersTable } from "@/components/users/users-table";
import { PageHeader } from "@/components/shared/page-header";
import { canManageUsers } from "@/lib/auth/permissions";
import { requireAdmin } from "@/lib/auth/get-current-profile";
import { listAdminUsers } from "@/lib/users/list-admin-users";
import { routes } from "@/lib/routes";
import { Suspense } from "react";

function AdminUsersFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-48 rounded bg-muted" />
      <div className="h-64 rounded-lg border bg-muted/40" />
    </div>
  );
}

async function AdminUsersContent() {
  const profile = await requireAdmin();
  const { users, total } = await listAdminUsers();
  const manageUsers = canManageUsers(profile.role);

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <PageHeader
        title={routes.adminUsers.label}
        description="Crear cuentas (superadmin), roles y estado activo/inactivo."
      />

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>
          <strong className="text-foreground">{total}</strong> usuario
          {total === 1 ? "" : "s"}
        </span>
        <span aria-hidden>·</span>
        <span>
          Tu rol: <strong className="text-foreground">{profile.role}</strong>
        </span>
      </div>

      {manageUsers ? <CreateUserForm /> : null}

      {users.length === 0 ? (
        <UserEmptyState />
      ) : (
        <UsersTable
          users={users}
          actorId={profile.id}
          canManageUsers={manageUsers}
        />
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminUsersFallback />}>
      <AdminUsersContent />
    </Suspense>
  );
}
