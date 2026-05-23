import { ProfileForm } from "@/components/profile/profile-form";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import {
  MUST_CHANGE_PASSWORD_PARAM,
} from "@/lib/auth/must-change-password";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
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

type PerfilContentProps = {
  searchParams: Promise<{ reason?: string }>;
};

async function PerfilContent({ searchParams }: PerfilContentProps) {
  const params = await searchParams;
  const current = await getCurrentProfile();

  if (!current) {
    redirect(ROUTES.LOGIN);
  }

  const supabase = await createClient();
  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, full_name, phone, avatar_url, role, is_active, must_change_password, created_at, updated_at",
    )
    .eq("id", current.id)
    .maybeSingle();

  if (profileError) {
    console.error("Error loading profile:", profileError.message);
  }

  const profile: Profile | null = profileData
    ? {
        ...(profileData as Profile),
        role: normalizeRole(profileData.role ?? site.defaultRole),
        is_active: profileData.is_active !== false,
        must_change_password: profileData.must_change_password === true,
      }
    : null;

  const mustChangePassword =
    current.must_change_password || profile?.must_change_password === true;
  const showMustChangeBanner =
    mustChangePassword || params.reason === MUST_CHANGE_PASSWORD_PARAM;

  return (
    <ProfileForm
      email={current.email}
      userId={current.id}
      profile={profile}
      roleDisplay={formatRoleLabel(profile?.role ?? site.defaultRole)}
      mustChangePassword={mustChangePassword}
      showMustChangeBanner={showMustChangeBanner}
    />
  );
}

type PerfilPageProps = {
  searchParams: Promise<{ reason?: string }>;
};

export default function PerfilPage({ searchParams }: PerfilPageProps) {
  return (
    <Suspense fallback={<PerfilFallback />}>
      <PerfilContent searchParams={searchParams} />
    </Suspense>
  );
}
