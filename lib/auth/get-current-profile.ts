import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/routes";
import { site } from "@/lib/site";
import {
  ACCOUNT_DEACTIVATED_MESSAGE,
  ACCOUNT_DEACTIVATED_PARAM,
} from "@/lib/auth/account-status";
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
    .select("full_name, role, is_active")
    .eq("id", id)
    .maybeSingle();

  const role = normalizeRole(profileData?.role ?? site.defaultRole);
  const is_active = profileData?.is_active !== false;

  return {
    id,
    email,
    role,
    full_name: profileData?.full_name ?? null,
    is_active,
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

export async function requireAdmin(): Promise<CurrentProfile> {
  const profile = await requireActiveProfile();

  if (!isAdminRole(profile.role)) {
    redirect(ROUTES.DASHBOARD);
  }

  return profile;
}

/** Solo `superadmin` (gestión avanzada de usuarios). */
export async function requireSuperAdmin(): Promise<CurrentProfile> {
  const profile = await requireActiveProfile();

  if (!isSuperAdminRole(profile.role)) {
    redirect(ROUTES.DASHBOARD);
  }

  return profile;
}
