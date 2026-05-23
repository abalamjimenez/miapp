import "server-only";

import type { AdminAuditAction } from "@/lib/audit/admin-audit-actions";
import { createClient } from "@/lib/supabase/server";

export type CreateAdminAuditLogInput = {
  action: AdminAuditAction | string;
  targetType?: string | null;
  targetId?: string | null;
  targetEmail?: string | null;
  metadata?: Record<string, unknown>;
};

/**
 * Registra una acción administrativa. No lanza error: la acción principal no debe fallar por el log.
 */
export async function createAdminAuditLog(
  input: CreateAdminAuditLogInput,
): Promise<void> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc("insert_admin_audit_log", {
      p_action: input.action,
      p_target_type: input.targetType ?? null,
      p_target_id: input.targetId ?? null,
      p_target_email: input.targetEmail ?? null,
      p_metadata: input.metadata ?? {},
    });

    if (error) {
      console.error("[createAdminAuditLog]", error.message);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[createAdminAuditLog]", message);
  }
}
