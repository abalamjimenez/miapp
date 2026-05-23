"use client";

import {
  updateUserRoleAction,
  type UpdateUserRoleState,
} from "@/app/(app)/admin/users/actions";
import { UserRoleBadge } from "@/components/users/user-role-badge";
import { UserRoleSelect } from "@/components/users/user-role-select";
import { AccentButton } from "@/components/branding/brand-accent";
import { isProtectedSuperadminRow } from "@/lib/users/role-rules";
import type { AdminUserListItem } from "@/types/admin-user";
import { ROLES, type UserRole } from "@/types/roles";
import { useActionState, useEffect, useState } from "react";

const initialState: UpdateUserRoleState = {};

type UserRoleActionsProps = {
  user: AdminUserListItem;
  actorId: string;
  canManageUsers: boolean;
  layout?: "inline" | "stacked";
};

export function UserRoleActions({
  user,
  actorId,
  canManageUsers,
  layout = "inline",
}: UserRoleActionsProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>(user.role);
  const [state, formAction, isPending] = useActionState(
    updateUserRoleAction,
    initialState,
  );

  const isSelf = isProtectedSuperadminRow(actorId, user.id);
  const isDirty = selectedRole !== user.role;
  const isDisabled = isPending || isSelf;

  useEffect(() => {
    setSelectedRole(user.role);
  }, [user.role]);

  useEffect(() => {
    if (state.success && state.userId === user.id) {
      setSelectedRole(user.role);
    }
  }, [state.success, state.userId, user.id, user.role]);

  if (!canManageUsers) {
    return <UserRoleBadge role={user.role} />;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (selectedRole === ROLES.SUPERADMIN && user.role !== ROLES.SUPERADMIN) {
      const confirmed = window.confirm(
        `¿Asignar rol Superadmin a ${user.email ?? user.fullName ?? "este usuario"}? Tendrá control total de la instancia.`,
      );
      if (!confirmed) {
        event.preventDefault();
        return;
      }
    }
  }

  const feedback =
    state.userId === user.id && state.error ? (
      <p className="text-xs text-destructive" role="alert">
        {state.error}
      </p>
    ) : state.userId === user.id && state.success ? (
      <p className="text-xs text-green-600 dark:text-green-500" role="status">
        Rol actualizado.
      </p>
    ) : null;

  if (isSelf) {
    return (
      <div className="space-y-1">
        <UserRoleBadge role={user.role} />
        <p className="text-xs text-muted-foreground">
          No puedes cambiar tu propio rol.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className={
        layout === "stacked"
          ? "flex flex-col gap-2"
          : "flex flex-wrap items-end gap-2"
      }
    >
      <input type="hidden" name="user_id" value={user.id} />
      <UserRoleSelect
        id={`role-${user.id}`}
        value={selectedRole}
        onChange={setSelectedRole}
        disabled={isDisabled}
      />
      <AccentButton
        type="submit"
        variant="outline"
        className="h-9 px-3 text-xs shrink-0"
        disabled={isDisabled || !isDirty}
      >
        {isPending ? "Guardando…" : "Guardar"}
      </AccentButton>
      {feedback}
    </form>
  );
}
