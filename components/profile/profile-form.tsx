"use client";

import { updateProfile, type UpdateProfileState } from "@/app/(app)/perfil/actions";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { MustChangePasswordBanner } from "@/components/profile/must-change-password-banner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/page-header";
import { routes } from "@/lib/routes";
import type { Profile } from "@/types";
import { useActionState } from "react";

const initialState: UpdateProfileState = {};

type ProfileFormProps = {
  email: string | null;
  userId: string | null;
  profile: Profile | null;
  roleDisplay: string;
  mustChangePassword: boolean;
  showMustChangeBanner: boolean;
};

export function ProfileForm({
  email,
  userId,
  profile,
  roleDisplay,
  mustChangePassword,
  showMustChangeBanner,
}: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfile,
    initialState,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={routes.profile.label}
        description={
          mustChangePassword
            ? "Cambia tu contraseña temporal para acceder al resto de la aplicación."
            : profile
              ? "Actualiza tu información personal."
              : "Aún no tienes un perfil guardado. Completa el formulario para crearlo."
        }
      />

      <MustChangePasswordBanner show={showMustChangeBanner} />

      <Card>
        <CardHeader>
          <CardTitle>Cuenta</CardTitle>
          <CardDescription>Datos de autenticación (solo lectura)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
            <Label className="text-muted-foreground">Email</Label>
            <p className="text-sm">{email ?? "No disponible"}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-[120px_1fr] sm:items-start">
            <Label className="text-muted-foreground">ID de usuario</Label>
            <p className="font-mono text-xs break-all">
              {userId ?? "No disponible"}
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
            <Label className="text-muted-foreground">Rol</Label>
            <p className="text-sm">{roleDisplay}</p>
            <p className="sm:col-span-2 text-xs text-muted-foreground">
              El rol solo puede cambiarse desde Supabase (no es editable aquí).
            </p>
          </div>
        </CardContent>
      </Card>

      {!mustChangePassword ? (
      <Card>
        <CardHeader>
          <CardTitle>Información personal</CardTitle>
          <CardDescription>Campos editables de tu perfil</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="full_name">Nombre completo</Label>
              <Input
                id="full_name"
                name="full_name"
                type="text"
                placeholder="Tu nombre"
                defaultValue={profile?.full_name ?? ""}
                autoComplete="name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+34 600 000 000"
                defaultValue={profile?.phone ?? ""}
                autoComplete="tel"
              />
            </div>

            {state.error ? (
              <p className="text-sm text-destructive" role="alert">
                {state.error}
              </p>
            ) : null}
            {state.success ? (
              <p className="text-sm text-green-600 dark:text-green-500" role="status">
                Perfil guardado correctamente.
              </p>
            ) : null}

            <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
              {isPending ? "Guardando…" : "Guardar cambios"}
            </Button>
          </form>
        </CardContent>
      </Card>
      ) : (
        <p className="text-sm text-muted-foreground rounded-lg border border-dashed px-4 py-3">
          La información personal estará disponible después de actualizar tu
          contraseña.
        </p>
      )}

      <ChangePasswordForm required={mustChangePassword} />
    </div>
  );
}
