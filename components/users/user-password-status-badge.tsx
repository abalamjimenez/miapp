import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type UserPasswordStatusBadgeProps = {
  mustChangePassword: boolean;
  className?: string;
};

export function UserPasswordStatusBadge({
  mustChangePassword,
  className,
}: UserPasswordStatusBadgeProps) {
  if (mustChangePassword) {
    return (
      <Badge
        variant="outline"
        className={cn(
          "font-normal border-amber-500/50 text-amber-800 dark:text-amber-300",
          className,
        )}
      >
        Contraseña temporal
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-normal border-emerald-500/40 text-emerald-700 dark:text-emerald-400",
        className,
      )}
    >
      Contraseña actualizada
    </Badge>
  );
}
