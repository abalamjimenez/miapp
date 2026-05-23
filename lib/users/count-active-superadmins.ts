import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function countActiveSuperAdmins(): Promise<number> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("count_active_superadmins");

  if (error) {
    console.warn("[countActiveSuperAdmins]", error.message);
    return 0;
  }

  return typeof data === "number" ? data : Number(data ?? 0);
}
