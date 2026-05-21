"use server";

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
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    return { error: "Debes iniciar sesión para actualizar tu perfil." };
  }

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

  revalidatePath("/perfil");
  return { success: true };
}
