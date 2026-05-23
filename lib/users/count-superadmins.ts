import "server-only";

import { createClient } from "@/lib/supabase/server";

/** Cuenta superadmins vía RPC (security definer). */
export async function countSuperAdmins(): Promise<number> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("count_superadmins");

  if (error) {
    console.warn("[countSuperAdmins]", error.message);
    return 0;
  }

  return typeof data === "number" ? data : Number(data ?? 0);
}
