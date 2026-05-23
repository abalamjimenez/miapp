import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { AdminAuditLogItem } from "@/types/admin-audit-log";

/** Máximo traído del RPC; paginación en app (Fase 10G). Migración 015 amplía el límite en DB. */
export const AUDIT_LIST_FETCH_LIMIT = 5000;

type AuditLogRow = {
  id: string;
  created_at: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  target_email: string | null;
  metadata: Record<string, unknown> | null;
  actor_user_id: string | null;
  actor_email: string | null;
  actor_full_name: string | null;
};

function mapRow(row: AuditLogRow): AdminAuditLogItem {
  return {
    id: row.id,
    createdAt: row.created_at,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    targetEmail: row.target_email,
    metadata:
      row.metadata && typeof row.metadata === "object" ? row.metadata : {},
    actorUserId: row.actor_user_id,
    actorEmail: row.actor_email,
    actorFullName: row.actor_full_name,
  };
}

export async function listAdminAuditLogs(
  limit: number = AUDIT_LIST_FETCH_LIMIT,
): Promise<{ logs: AdminAuditLogItem[]; total: number }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_audit_logs", {
    p_limit: limit,
  });

  if (error) {
    console.warn("[listAdminAuditLogs]", error.message);
    return { logs: [], total: 0 };
  }

  const logs = ((data ?? []) as AuditLogRow[]).map(mapRow);
  return { logs, total: logs.length };
}
