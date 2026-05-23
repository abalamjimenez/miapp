import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type UserAccountStatusBadgeProps = {
  isActive: boolean;
  className?: string;
};

export function UserAccountStatusBadge({
  isActive,
  className,
}: UserAccountStatusBadgeProps) {
  if (isActive) {
    return (
      <Badge
        variant="outline"
        className={cn("font-normal border-emerald-500/40 text-emerald-700 dark:text-emerald-400", className)}
      >
        Activo
      </Badge>
    );
  }

  return (
    <Badge variant="secondary" className={cn("font-normal", className)}>
      Desactivado
    </Badge>
  );
}
