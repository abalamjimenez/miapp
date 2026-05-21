import { AuthButtonClient } from "@/components/auth/auth-button-client";
import { createClient } from "@/lib/supabase/server";

export async function AuthButton() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;
  const email = typeof user?.email === "string" ? user.email : undefined;

  return <AuthButtonClient email={email} />;
}
