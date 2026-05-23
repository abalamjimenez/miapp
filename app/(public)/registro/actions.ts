"use server";

import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/routes";
import { getResolvedSiteConfig } from "@/lib/site-settings";
import { redirect } from "next/navigation";

export type SignUpActionState = {
  error?: string;
};

export async function signUpAction(
  _prevState: SignUpActionState,
  formData: FormData,
): Promise<SignUpActionState> {
  const { config } = await getResolvedSiteConfig();

  if (!config.allowPublicRegistration) {
    return { error: "El registro público está deshabilitado." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const repeatPassword = String(formData.get("repeat_password") ?? "");

  if (!email || !password) {
    return { error: "Email y contraseña son obligatorios." };
  }

  if (password !== repeatPassword) {
    return { error: "Las contraseñas no coinciden." };
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${config.appUrl}${ROUTES.DASHBOARD}`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/auth/sign-up-success");
}
