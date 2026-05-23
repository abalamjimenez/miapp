import { ProfileForm } from "@/components/profile/profile-form";
import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/routes";
import { site } from "@/lib/site";
import type { Profile } from "@/types";
import { formatRoleLabel, normalizeRole } from "@/types/roles";
import { redirect } from "next/navigation";
import { Suspense } from "react";

function PerfilFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-32 rounded bg-muted" />
      <div className="h-48 rounded-lg border bg-muted/50" />
      <div className="h-64 rounded-lg border bg-muted/50" />
    </div>
  );
}

async function PerfilContent() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims) {
    redirect(ROUTES.LOGIN);
  }

  const claims = claimsData.claims;
  const email = typeof claims.email === "string" ? claims.email : null;
  const userId = typeof claims.sub === "string" ? claims.sub : null;

  if (!userId) {
    redirect(ROUTES.LOGIN);
  }

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, full_name, phone, avatar_url, role, created_at, updated_at",
    )
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("Error loading profile:", profileError.message);
  }

  const profile: Profile | null = profileData
    ? {
        ...(profileData as Profile),
        role: normalizeRole(profileData.role ?? site.defaultRole),
      }
    : null;

  return (
    <ProfileForm
      email={email}
      userId={userId}
      profile={profile}
      roleDisplay={formatRoleLabel(profile?.role ?? site.defaultRole)}
    />
  );
}

export default function PerfilPage() {
  return (
    <Suspense fallback={<PerfilFallback />}>
      <PerfilContent />
    </Suspense>
  );
}
