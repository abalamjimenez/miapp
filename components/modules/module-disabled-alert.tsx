import Link from "next/link";
import { getModuleGuardLabel } from "@/lib/modules/module-guards";
import { ROUTES } from "@/lib/routes";
import type { AppModuleKey } from "@/types/app-module";

type ModuleDisabledAlertProps = {
  moduleKey: AppModuleKey;
};

export async function ModuleDisabledAlert({ moduleKey }: ModuleDisabledAlertProps) {
  const label = await getModuleGuardLabel(moduleKey);

  return (
    <div
      className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm"
      role="alert"
    >
      <p>
        El módulo <strong className="text-foreground">{label}</strong> está
        desactivado.
      </p>
      <p className="mt-2 text-muted-foreground">
        Actívalo en{" "}
        <Link
          href={ROUTES.ADMIN_SETTINGS}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Configuración
        </Link>{" "}
        (pestaña Módulos) si necesitas usarlo.
      </p>
    </div>
  );
}
