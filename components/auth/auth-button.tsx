import { AuthButtonClient } from "@/components/auth/auth-button-client";
import { getResolvedSiteConfig } from "@/lib/site-settings";
import { createClient } from "@/lib/supabase/server";

export async function AuthButton() {
  const [supabase, { config }] = await Promise.all([
    createClient(),
    getResolvedSiteConfig(),
  ]);
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;
  const email = typeof user?.email === "string" ? user.email : undefined;

  return (
    <AuthButtonClient
      email={email}
      allowPublicRegistration={config.allowPublicRegistration}
    />
  );
}
