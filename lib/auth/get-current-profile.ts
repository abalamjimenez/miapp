import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/routes";
import { site } from "@/lib/site";
import { normalizeRole, type UserRole } from "@/types/roles";
import { redirect } from "next/navigation";

export type CurrentProfile = {
  id: string;
  email: string | null;
  role: UserRole;
  full_name: string | null;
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
    .select("full_name, role")
    .eq("id", id)
    .maybeSingle();

  const role = normalizeRole(
    profileData?.role ?? site.defaultRole,
  );

  return {
    id,
    email,
    role,
    full_name: profileData?.full_name ?? null,
  };
}

export async function requireAdmin(): Promise<CurrentProfile> {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect(ROUTES.LOGIN);
  }

  if (profile.role !== "admin") {
    redirect(ROUTES.DASHBOARD);
  }

  return profile;
}
