"use client";

import {
  resetUserPasswordAction,
  type ResetUserPasswordState,
} from "@/app/(app)/admin/users/actions";
import { TemporaryPasswordField } from "@/components/users/temporary-password-field";
import { AccentButton } from "@/components/branding/brand-accent";
import { Button } from "@/components/ui/button";
import {
  isSelfPasswordResetTarget,
  RESET_OWN_PASSWORD_MESSAGE,
} from "@/lib/users/reset-password-rules";
import { generateTemporaryPassword } from "@/lib/users/generate-temporary-password";
import type { AdminUserListItem } from "@/types/admin-user";
import { useActionState, useState } from "react";

const initialState: ResetUserPasswordState = {};

const CONFIRM_RESET_MESSAGE =
  "Esto reemplazará la contraseña actual del usuario y lo obligará a cambiarla al iniciar sesión.";

type UserPasswordResetActionsProps = {
  user: AdminUserListItem;
  actorId: string;
  canManageUsers: boolean;
};

export function UserPasswordResetActions({
  user,
  actorId,
  canManageUsers,
}: UserPasswordResetActionsProps) {
  const [formKey, setFormKey] = useState(0);

  return (
    <UserPasswordResetActionsInner
      key={formKey}
      user={user}
      actorId={actorId}
      canManageUsers={canManageUsers}
      onResetForm={() => setFormKey((k) => k + 1)}
    />
  );
}

function UserPasswordResetActionsInner({
  user,
  actorId,
  canManageUsers,
  onResetForm,
}: UserPasswordResetActionsProps & {
  onResetForm: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState(() => generateTemporaryPassword());
  const [state, formAction, isPending] = useActionState(
    resetUserPasswordAction,
    initialState,
  );

  if (!canManageUsers) {
    return null;
  }

  if (isSelfPasswordResetTarget(actorId, user.id)) {
    return (
      <p className="text-xs text-muted-foreground max-w-[220px]">
        {RESET_OWN_PASSWORD_MESSAGE}
      </p>
    );
  }

  const isThisUser = state.userId === user.id;
  const showSuccess = isThisUser && state.success;
  const showError = isThisUser && state.error;

  if (showSuccess) {
    return (
      <div className="space-y-2 max-w-[280px]">
        <p className="text-xs text-green-600 dark:text-green-500" role="status">
          Contraseña temporal asignada. El usuario deberá cambiarla al iniciar
          sesión.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          onClick={() => {
            onResetForm();
            setOpen(false);
            setPassword(generateTemporaryPassword());
          }}
        >
          Asignar otra contraseña
        </Button>
      </div>
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (!window.confirm(CONFIRM_RESET_MESSAGE)) {
      event.preventDefault();
    }
  }

  return (
    <div className="space-y-2 max-w-[280px]">
      {!open ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          onClick={() => setOpen(true)}
        >
          Asignar contraseña temporal
        </Button>
      ) : (
        <form
          action={formAction}
          onSubmit={handleSubmit}
          className="space-y-3 rounded-md border border-border bg-muted/20 p-3"
        >
          <input type="hidden" name="user_id" value={user.id} />
          <TemporaryPasswordField
            id={`reset-password-${user.id}`}
            name="new_temporary_password"
            label="Nueva contraseña temporal"
            value={password}
            onChange={setPassword}
            helpText="Comparte esta contraseña con el usuario de forma segura. No se envía correo automático."
          />
          {showError ? (
            <p className="text-xs text-destructive" role="alert">
              {state.error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <AccentButton
              type="submit"
              className="h-8 px-3 text-xs"
              disabled={isPending}
            >
              {isPending ? "Guardando…" : "Confirmar reset"}
            </AccentButton>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs"
              disabled={isPending}
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
