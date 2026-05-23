import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/routes";
import { site } from "@/lib/site";
import {
  ACCOUNT_DEACTIVATED_MESSAGE,
  ACCOUNT_DEACTIVATED_PARAM,
} from "@/lib/auth/account-status";
import { enforceMustChangePasswordGate } from "@/lib/auth/must-change-password";
import {
  isAdminRole,
  isSuperAdminRole,
  normalizeRole,
  type UserRole,
} from "@/types/roles";
import { redirect } from "next/navigation";

export type CurrentProfile = {
  id: string;
  email: string | null;
  role: UserRole;
  full_name: string | null;
  is_active: boolean;
  must_change_password: boolean;
};

export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    return null;
  }

  const id =
    typeof claimsData.claims.sub === "string" ? claimsData.claims.sub : null;

  if (!id) {
    return null;
  }

  const email =
    typeof claimsData.claims.email === "string"
      ? claimsData.claims.email
      : null;

  const { data: profileData } = await supabase
    .from("profiles")
    .select("full_name, role, is_active, must_change_password")
    .eq("id", id)
    .maybeSingle();

  const role = normalizeRole(profileData?.role ?? site.defaultRole);
  const is_active = profileData?.is_active !== false;
  const must_change_password = profileData?.must_change_password === true;

  return {
    id,
    email,
    role,
    full_name: profileData?.full_name ?? null,
    is_active,
    must_change_password,
  };
}

/**
 * Sesión autenticada con cuenta activa. Si `is_active = false`, cierra sesión y redirige a login.
 */
export async function requireActiveProfile(): Promise<CurrentProfile> {
  const supabase = await createClient();
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect(ROUTES.LOGIN);
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    redirect(
      `${ROUTES.LOGIN}?error=${ACCOUNT_DEACTIVATED_PARAM}&message=${encodeURIComponent(ACCOUNT_DEACTIVATED_MESSAGE)}`,
    );
  }

  return profile;
}

/**
 * Cuenta activa y contraseña ya actualizada (no bloqueada por temporal).
 * Redirige a `/perfil?reason=must_change_password` si aplica.
 */
export async function requireFullAppAccess(): Promise<CurrentProfile> {
  const profile = await requireActiveProfile();

  if (profile.must_change_password) {
    redirect(
      `${ROUTES.PROFILE}?reason=must_change_password`,
    );
  }

  return profile;
}

/** Valida acceso completo usando pathname (p. ej. header `x-pathname` del proxy). */
export async function requireFullAppAccessForPath(
  pathname: string,
): Promise<CurrentProfile> {
  const profile = await requireActiveProfile();
  enforceMustChangePasswordGate(profile, pathname);
  return profile;
}

export async function requireAdmin(): Promise<CurrentProfile> {
  const profile = await requireFullAppAccess();

  if (!isAdminRole(profile.role)) {
    redirect(ROUTES.DASHBOARD);
  }

  return profile;
}

/** Solo `superadmin` (gestión avanzada de usuarios). */
export async function requireSuperAdmin(): Promise<CurrentProfile> {
  const profile = await requireFullAppAccess();

  if (!isSuperAdminRole(profile.role)) {
    redirect(ROUTES.DASHBOARD);
  }

  return profile;
}
