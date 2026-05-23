"use client";

import {
  createUserWithTemporaryPasswordAction,
  type CreateUserWithTemporaryPasswordState,
} from "@/app/(app)/admin/users/actions";
import { SettingsCard } from "@/components/admin/settings-card";
import { AccentButton } from "@/components/branding/brand-accent";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ASSIGNABLE_ROLES,
  type AssignableRole,
} from "@/lib/users/role-rules";
import { generateTemporaryPassword } from "@/lib/users/generate-temporary-password";
import { formatRoleLabel } from "@/types/roles";
import { Check, Copy } from "lucide-react";
import { useActionState, useState } from "react";

const initialState: CreateUserWithTemporaryPasswordState = {};

const selectClassName =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

export function CreateUserForm() {
  const [formKey, setFormKey] = useState(0);

  return <CreateUserFormInner key={formKey} onReset={() => setFormKey((k) => k + 1)} />;
}

function CreateUserFormInner({ onReset }: { onReset: () => void }) {
  const [state, formAction, isPending] = useActionState(
    createUserWithTemporaryPasswordAction,
    initialState,
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(() => generateTemporaryPassword());
  const [role, setRole] = useState<AssignableRole>("user");
  const [isActive, setIsActive] = useState(true);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(true);

  function handleGeneratePassword() {
    setPassword(generateTemporaryPassword());
    setCopied(false);
  }

  async function handleCopyPassword() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (role === "superadmin") {
      const confirmed = window.confirm(
        "¿Crear un nuevo usuario con rol Superadmin? Tendrá control total de la instancia.",
      );
      if (!confirmed) {
        event.preventDefault();
      }
    }
  }

  if (state.success) {
    return (
      <SettingsCard
        title="Usuario creado"
        description={`Se creó la cuenta ${state.createdEmail ?? ""}. El listado se actualizó abajo.`}
      >
        <p className="text-sm text-green-600 dark:text-green-500" role="status">
          El usuario puede iniciar sesión con el email y la contraseña temporal
          que compartiste (si está activo).
        </p>
        <Button type="button" variant="outline" className="mt-2" onClick={onReset}>
          Crear otro usuario
        </Button>
      </SettingsCard>
    );
  }

  return (
    <SettingsCard
      title="Crear usuario"
      description="Password temporal vía Supabase Admin API (solo servidor). No se guarda la contraseña en la base de datos."
    >
      <div className="flex justify-end -mt-2 mb-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-xs"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Ocultar formulario" : "Mostrar formulario"}
        </Button>
      </div>

      {expanded ? (
        <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="create-user-email">Email</Label>
            <Input
              id="create-user-email"
              name="email"
              type="email"
              required
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usuario@ejemplo.com"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="create-user-password">Contraseña temporal</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                id="create-user-password"
                name="password"
                type="text"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="font-mono flex-1 min-w-[200px]"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGeneratePassword}
              >
                Generar
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={handleCopyPassword}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar
                  </>
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Comparte este password temporal con el usuario y pídele cambiarlo
              después. Mínimo 8 caracteres.
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="create-user-role">Rol inicial</Label>
              <select
                id="create-user-role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value as AssignableRole)}
                className={selectClassName}
              >
                {ASSIGNABLE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {formatRoleLabel(r)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <span className="text-sm font-medium leading-none">Estado</span>
              <input
                type="hidden"
                name="is_active"
                value={isActive ? "1" : "0"}
              />
              <label
                htmlFor="create-user-active"
                className="flex items-start gap-3 rounded-md border border-border p-4 cursor-pointer hover:bg-muted/40"
              >
                <Checkbox
                  id="create-user-active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked === true)}
                />
                <span className="text-sm text-muted-foreground leading-relaxed">
                  Usuario activo (puede iniciar sesión si la cuenta está
                  habilitada)
                </span>
              </label>
            </div>
          </div>

          {state.error ? (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          ) : null}

          <AccentButton type="submit" disabled={isPending} className="w-full sm:w-auto">
            {isPending ? "Creando usuario…" : "Crear usuario"}
          </AccentButton>

          <p className="text-xs text-muted-foreground border-t border-dashed pt-3">
            El usuario puede cambiar la contraseña en{" "}
            <span className="font-medium text-foreground">/perfil</span> (Seguridad).
            TODO (fase futura): reset forzado por admin e invitaciones por email.
          </p>
        </form>
      ) : null}
    </SettingsCard>
  );
}
