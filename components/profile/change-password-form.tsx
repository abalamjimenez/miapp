"use client";

import {
  updatePasswordAction,
  type UpdatePasswordState,
} from "@/app/(app)/perfil/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/validate-password";
import { useActionState, useState } from "react";

const initialState: UpdatePasswordState = {};

type ChangePasswordFormProps = {
  /** Destaca la sección cuando el usuario debe cambiar contraseña temporal. */
  required?: boolean;
};

export function ChangePasswordForm({ required = false }: ChangePasswordFormProps) {
  const [formKey, setFormKey] = useState(0);

  return (
    <ChangePasswordFormInner
      key={formKey}
      required={required}
      onSuccessReset={() => setFormKey((k) => k + 1)}
    />
  );
}

function ChangePasswordFormInner({
  required = false,
  onSuccessReset,
}: ChangePasswordFormProps & {
  onSuccessReset: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    initialState,
  );
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  if (state.success) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Seguridad</CardTitle>
          <CardDescription>Contraseña de acceso a la aplicación</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-green-600 dark:text-green-500" role="status">
            Tu contraseña se actualizó correctamente. Ya puedes usar el resto de
            la aplicación.
          </p>
          <Button type="button" variant="outline" onClick={onSuccessReset}>
            Cambiar contraseña de nuevo
          </Button>
        </CardContent>
      </Card>
    );
  }

  const inputType = showPassword ? "text" : "password";

  return (
    <Card
      className={
        required
          ? "border-amber-500/50 ring-1 ring-amber-500/20 shadow-sm"
          : undefined
      }
    >
      <CardHeader>
        <CardTitle>Seguridad</CardTitle>
        <CardDescription>
          {required
            ? "Obligatorio: establece tu nueva contraseña para continuar"
            : "Contraseña de acceso a la aplicación"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-6">
          <p className="text-sm text-muted-foreground">
            Si recibiste una contraseña temporal, cámbiala aquí por una contraseña
            propia. Mínimo {PASSWORD_MIN_LENGTH} caracteres, con al menos una letra
            y un número.
          </p>

          <div className="grid gap-2">
            <Label htmlFor="password">Nueva contraseña</Label>
            <Input
              id="password"
              name="password"
              type={inputType}
              required
              minLength={PASSWORD_MIN_LENGTH}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="confirm_password">Confirmar nueva contraseña</Label>
            <Input
              id="confirm_password"
              name="confirm_password"
              type={inputType}
              required
              minLength={PASSWORD_MIN_LENGTH}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <label
            htmlFor="show-password"
            className="flex items-center gap-2 text-sm cursor-pointer"
          >
            <Checkbox
              id="show-password"
              checked={showPassword}
              onCheckedChange={(checked) => setShowPassword(checked === true)}
            />
            Mostrar contraseña
          </label>

          {state.error ? (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          ) : null}

          <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
            {isPending ? "Actualizando…" : "Actualizar contraseña"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
