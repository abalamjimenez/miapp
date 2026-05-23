import { Badge } from "@/components/ui/badge";
import { getAdminAuditActionLabel } from "@/lib/audit/admin-audit-actions";
import { cn } from "@/lib/utils";

type AuditActionBadgeProps = {
  action: string;
  className?: string;
};

export function AuditActionBadge({ action, className }: AuditActionBadgeProps) {
  return (
    <Badge variant="secondary" className={cn("font-normal whitespace-nowrap", className)}>
      {getAdminAuditActionLabel(action)}
    </Badge>
  );
}
