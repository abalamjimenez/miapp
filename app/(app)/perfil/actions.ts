"use server";

import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { mapPasswordUpdateError } from "@/lib/auth/password-update-errors";
import { parsePasswordChangeForm } from "@/lib/auth/validate-password";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type UpdateProfileState = {
  success?: boolean;
  error?: string;
};

async function getAuthenticatedUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  return typeof data.claims.sub === "string" ? data.claims.sub : null;
}

export async function updateProfile(
  _prevState: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const current = await getCurrentProfile();

  if (!current) {
    return { error: "Debes iniciar sesión para actualizar tu perfil." };
  }

  if (current.must_change_password) {
    return {
      error:
        "Debes cambiar tu contraseña temporal antes de editar tu información personal.",
    };
  }

  const userId = current.id;

  const fullNameRaw = formData.get("full_name");
  const phoneRaw = formData.get("phone");

  const full_name =
    typeof fullNameRaw === "string" ? fullNameRaw.trim() || null : null;
  const phone = typeof phoneRaw === "string" ? phoneRaw.trim() || null : null;

  const supabase = await createClient();

  // Solo campos editables por el usuario; nunca actualizar role desde el cliente.
  const { error } = await supabase.from("profiles").upsert(
    {
      id: userId,
      full_name,
      phone,
    },
    { onConflict: "id" },
  );

  if (error) {
    return {
      error: error.message || "No se pudo guardar el perfil. Inténtalo de nuevo.",
    };
  }

  revalidatePath(ROUTES.PROFILE);
  return { success: true };
}

export type UpdatePasswordState = {
  success?: boolean;
  error?: string;
};

export async function updatePasswordAction(
  _prevState: UpdatePasswordState,
  formData: FormData,
): Promise<UpdatePasswordState> {
  const profile = await getCurrentProfile();

  if (!profile) {
    return { error: "Debes iniciar sesión para cambiar tu contraseña." };
  }

  if (!profile.is_active) {
    return {
      error: "Tu cuenta está desactivada. No puedes cambiar la contraseña.",
    };
  }

  const parsed = parsePasswordChangeForm(formData);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.password,
  });

  if (error) {
    return { error: mapPasswordUpdateError(error.message) };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ must_change_password: false })
    .eq("id", profile.id);

  if (profileError) {
    return {
      error:
        "La contraseña se actualizó en Auth, pero no se pudo actualizar el perfil. Contacta a un administrador.",
    };
  }

  revalidatePath(ROUTES.PROFILE);
  revalidatePath(ROUTES.DASHBOARD);
  revalidatePath(ROUTES.ADMIN);

  return { success: true };
}
