"use client";

import { AuditActionBadge } from "@/components/audit/audit-action-badge";
import { AuditMetadataSummary } from "@/components/audit/audit-metadata-summary";
import { formatShortUserId, formatUserDate } from "@/lib/users/format-user";
import type { AdminAuditLogItem } from "@/types/admin-audit-log";
import { cn } from "@/lib/utils";

type AuditLogTableProps = {
  logs: AdminAuditLogItem[];
};

function formatActor(log: AdminAuditLogItem): string {
  if (log.actorFullName?.trim()) {
    return log.actorFullName.trim();
  }
  if (log.actorEmail) {
    return log.actorEmail;
  }
  if (log.actorUserId) {
    return formatShortUserId(log.actorUserId);
  }
  return "Sistema";
}

function formatTarget(log: AdminAuditLogItem): string {
  if (log.targetEmail) {
    return log.targetEmail;
  }
  if (log.targetType && log.targetId) {
    return `${log.targetType} · ${formatShortUserId(log.targetId)}`;
  }
  if (log.targetType) {
    return log.targetType;
  }
  return "—";
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  if (logs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground rounded-lg border border-dashed px-4 py-8 text-center">
        Aún no hay registros de auditoría.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="hidden md:block overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left">
              <th className="p-3 font-medium whitespace-nowrap">Fecha</th>
              <th className="p-3 font-medium min-w-[140px]">Actor</th>
              <th className="p-3 font-medium">Acción</th>
              <th className="p-3 font-medium min-w-[160px]">Objetivo</th>
              <th className="p-3 font-medium min-w-[200px]">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr
                key={log.id}
                className="border-b last:border-b-0 hover:bg-muted/20 align-top"
              >
                <td className="p-3 text-muted-foreground whitespace-nowrap">
                  {formatUserDate(log.createdAt)}
                </td>
                <td className="p-3">
                  <p className="font-medium">{formatActor(log)}</p>
                  {log.actorEmail ? (
                    <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                      {log.actorEmail}
                    </p>
                  ) : null}
                </td>
                <td className="p-3">
                  <AuditActionBadge action={log.action} />
                </td>
                <td className="p-3 text-muted-foreground">
                  <p className="truncate max-w-[220px]" title={formatTarget(log)}>
                    {formatTarget(log)}
                  </p>
                  {log.targetEmail ? (
                    <p className="text-xs truncate max-w-[220px]">{log.targetEmail}</p>
                  ) : null}
                </td>
                <td className="p-3">
                  <AuditMetadataSummary
                    action={log.action}
                    metadata={log.metadata}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="md:hidden flex flex-col gap-3">
        {logs.map((log) => (
          <li
            key={log.id}
            className={cn("rounded-lg border bg-card p-4 shadow-sm space-y-3")}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <AuditActionBadge action={log.action} />
              <time className="text-xs text-muted-foreground">
                {formatUserDate(log.createdAt)}
              </time>
            </div>
            <dl className="grid gap-2 text-xs">
              <div>
                <dt className="text-muted-foreground">Actor</dt>
                <dd className="font-medium">{formatActor(log)}</dd>
                {log.actorEmail ? (
                  <dd className="text-muted-foreground truncate">{log.actorEmail}</dd>
                ) : null}
              </div>
              <div>
                <dt className="text-muted-foreground">Objetivo</dt>
                <dd>{formatTarget(log)}</dd>
                {log.targetEmail ? (
                  <dd className="text-muted-foreground">{log.targetEmail}</dd>
                ) : null}
              </div>
              <div>
                <dt className="text-muted-foreground mb-1">Detalle</dt>
                <dd>
                  <AuditMetadataSummary
                    action={log.action}
                    metadata={log.metadata}
                  />
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
