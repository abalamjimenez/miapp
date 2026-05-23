import "server-only";

import { mapResetPasswordError } from "@/lib/users/reset-password-errors";
import { createAdminClient } from "@/lib/supabase/admin";

export type ResetUserPasswordAdminResult =
  | { ok: true; userId: string }
  | { ok: false; error: string };

/**
 * Asigna contraseña temporal vía Admin API y obliga cambio en /perfil.
 * Fase 10D — la contraseña no se guarda en DB.
 */
export async function resetUserPasswordWithAdminApi(
  targetUserId: string,
  newTemporaryPassword: string,
): Promise<ResetUserPasswordAdminResult> {
  const admin = createAdminClient();

  const { error: authError } = await admin.auth.admin.updateUserById(
    targetUserId,
    { password: newTemporaryPassword },
  );

  if (authError) {
    return {
      ok: false,
      error: mapResetPasswordError(authError.message),
    };
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({ must_change_password: true })
    .eq("id", targetUserId);

  if (profileError) {
    return {
      ok: false,
      error: mapResetPasswordError(profileError.message),
    };
  }

  return { ok: true, userId: targetUserId };
}
