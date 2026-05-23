import "server-only";

import {
  buildCsvFilename,
  createCsv,
  createCsvResponse,
} from "@/lib/csv/create-csv";
import type { AdminAuditLogItem } from "@/types/admin-audit-log";

const AUDIT_CSV_HEADERS = [
  "created_at",
  "actor_user_id",
  "actor_email",
  "action",
  "target_type",
  "target_id",
  "target_email",
  "metadata_json",
] as const;

export function auditLogsToCsvRows(logs: AdminAuditLogItem[]): unknown[][] {
  return logs.map((log) => [
    log.createdAt,
    log.actorUserId ?? "",
    log.actorEmail ?? "",
    log.action,
    log.targetType ?? "",
    log.targetId ?? "",
    log.targetEmail ?? "",
    JSON.stringify(log.metadata ?? {}),
  ]);
}

export function createAuditLogsCsv(logs: AdminAuditLogItem[]): string {
  return createCsv([...AUDIT_CSV_HEADERS], auditLogsToCsvRows(logs));
}

export function createAuditLogsCsvResponse(logs: AdminAuditLogItem[]): Response {
  return createCsvResponse(
    createAuditLogsCsv(logs),
    buildCsvFilename("auditoria"),
  );
}
