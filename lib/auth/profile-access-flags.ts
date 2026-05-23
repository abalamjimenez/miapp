import type { SupabaseClient } from "@supabase/supabase-js";

export type ProfileAccessFlags = {
  is_active: boolean;
  must_change_password: boolean;
};

export async function fetchProfileAccessFlags(
  supabase: SupabaseClient,
  userId: string,
): Promise<ProfileAccessFlags | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("is_active, must_change_password")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    is_active: data.is_active !== false,
    must_change_password: data.must_change_password === true,
  };
}
