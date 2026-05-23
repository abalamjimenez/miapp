import "server-only";

import type { CreateUserInput } from "@/lib/users/create-user-validation";
import { mapCreateUserError } from "@/lib/users/create-user-errors";
import { createAdminClient } from "@/lib/supabase/admin";

export type CreateUserAdminResult =
  | { ok: true; userId: string; email: string }
  | { ok: false; error: string };

/**
 * Crea usuario en Auth (Admin API) y sincroniza public.profiles.
 * Fase 10C.1 — password temporal no se guarda en DB.
 */
export async function createUserWithAdminApi(
  input: CreateUserInput,
): Promise<CreateUserAdminResult> {
  const admin = createAdminClient();

  const { data: authData, error: authError } =
    await admin.auth.admin.createUser({
      email: input.email,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        created_by_admin: true,
      },
    });

  if (authError || !authData.user) {
    return {
      ok: false,
      error: mapCreateUserError(authError?.message ?? "Error al crear usuario."),
    };
  }

  const userId = authData.user.id;

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: userId,
      role: input.role,
      is_active: input.isActive,
      must_change_password: true,
    },
    { onConflict: "id" },
  );

  if (profileError) {
    return {
      ok: false,
      error: mapCreateUserError(profileError.message),
    };
  }

  return {
    ok: true,
    userId,
    email: input.email,
  };
}
