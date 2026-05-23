"use client";

import {
  updateUserActiveStatusAction,
  type UpdateUserActiveStatusState,
} from "@/app/(app)/admin/users/actions";
import { UserAccountStatusBadge } from "@/components/users/user-account-status-badge";
import { AccentButton } from "@/components/branding/brand-accent";
import { isSelfActiveTarget } from "@/lib/users/active-status-rules";
import type { AdminUserListItem } from "@/types/admin-user";
import { ROLES } from "@/types/roles";
import { useActionState, useEffect } from "react";

const initialState: UpdateUserActiveStatusState = {};

type UserActiveActionsProps = {
  user: AdminUserListItem;
  actorId: string;
  canManageUsers: boolean;
};

export function UserActiveActions({
  user,
  actorId,
  canManageUsers,
}: UserActiveActionsProps) {
  const [state, formAction, isPending] = useActionState(
    updateUserActiveStatusAction,
    initialState,
  );

  const isSelf = isSelfActiveTarget(actorId, user.id);
  const nextIsActive = !user.isActive;

  useEffect(() => {
    if (state.success && state.userId === user.id) {
      // Lista se revalida en el servidor.
    }
  }, [state.success, state.userId, user.id]);

  if (!canManageUsers) {
    return <UserAccountStatusBadge isActive={user.isActive} />;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (!user.isActive) {
      return;
    }

    const label = user.email ?? user.fullName ?? "este usuario";
    let message = `¿Deseas desactivar a ${label}? No podrá acceder a la aplicación.`;

    if (user.role === ROLES.SUPERADMIN || user.role === ROLES.ADMIN) {
      message = `¿Deseas desactivar a ${label} (${user.role})? Perderá acceso de inmediato.`;
    }

    if (!window.confirm(message)) {
      event.preventDefault();
    }
  }

  const feedback =
    state.userId === user.id && state.error ? (
      <p className="text-xs text-destructive" role="alert">
        {state.error}
      </p>
    ) : state.userId === user.id && state.success ? (
      <p className="text-xs text-green-600 dark:text-green-500" role="status">
        {user.isActive ? "Usuario desactivado." : "Usuario activado."}
      </p>
    ) : null;

  if (isSelf) {
    return (
      <div className="space-y-1">
        <UserAccountStatusBadge isActive={user.isActive} />
        <p className="text-xs text-muted-foreground">
          No puedes desactivar tu propia cuenta.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <UserAccountStatusBadge isActive={user.isActive} />
      <form action={formAction} onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="user_id" value={user.id} />
        <input
          type="hidden"
          name="is_active"
          value={nextIsActive ? "1" : "0"}
        />
        <AccentButton
          type="submit"
          variant={user.isActive ? "outline" : "solid"}
          className="h-8 px-3 text-xs"
          disabled={isPending}
        >
          {isPending
            ? "Guardando…"
            : user.isActive
              ? "Desactivar"
              : "Activar"}
        </AccentButton>
      </form>
      {feedback}
    </div>
  );
}
