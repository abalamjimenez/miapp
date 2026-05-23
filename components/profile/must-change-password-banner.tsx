import { MUST_CHANGE_PASSWORD_MESSAGE } from "@/lib/auth/must-change-password";
import { cn } from "@/lib/utils";

type MustChangePasswordBannerProps = {
  show: boolean;
  className?: string;
};

export function MustChangePasswordBanner({
  show,
  className,
}: MustChangePasswordBannerProps) {
  if (!show) {
    return null;
  }

  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 dark:text-amber-100",
        className,
      )}
    >
      <p className="font-medium">{MUST_CHANGE_PASSWORD_MESSAGE}</p>
      <p className="mt-1 text-amber-900/80 dark:text-amber-100/80">
        Usa la sección <strong>Seguridad</strong> más abajo para establecer tu
        nueva contraseña.
      </p>
    </div>
  );
}
