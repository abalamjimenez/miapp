"use client";

import {
  resetSiteSettings,
  type ResetSiteSettingsState,
} from "@/app/(app)/admin/settings/actions";
import { SettingsCard } from "@/components/admin/settings-card";
import { Button } from "@/components/ui/button";
import type { SiteConfigSource } from "@/types/site-settings";
import { useActionState } from "react";

const initialState: ResetSiteSettingsState = {};

const CONFIRM_MESSAGE =
  "Esto eliminará la configuración persistida y restaurará la configuración desde archivos (lib/site-config.ts y presets). ¿Continuar?";

type SiteSettingsResetProps = {
  source: SiteConfigSource;
  settingsId?: string | null;
};

function SourceBadge({ source }: { source: SiteConfigSource }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
        source === "database"
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground"
      }`}
    >
      {source === "database" ? "database" : "file"}
    </span>
  );
}

export function SiteSettingsReset({ source, settingsId }: SiteSettingsResetProps) {
  const [state, formAction, isPending] = useActionState(
    resetSiteSettings,
    initialState,
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (!confirm(CONFIRM_MESSAGE)) {
      event.preventDefault();
    }
  }

  return (
    <SettingsCard
      title="Configuración persistida"
      description="Origen activo de la plantilla en runtime."
    >
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground">Origen actual:</span>
          <SourceBadge source={source} />
          {settingsId ? (
            <span className="font-mono text-xs text-muted-foreground">
              id: {settingsId}
            </span>
          ) : null}
        </div>

        {source === "file" ? (
          <p className="text-muted-foreground">
            No hay fila en <span className="font-mono text-xs">site_settings</span>.
            La app usa <span className="font-mono text-xs">lib/site-config.ts</span> y
            presets.
          </p>
        ) : (
          <p className="text-muted-foreground">
            Los valores guardados en Supabase tienen prioridad sobre los archivos.
            Puedes restaurar el modo archivo eliminando la fila persistida.
          </p>
        )}

        {source === "database" ? (
          <form action={formAction} onSubmit={handleSubmit}>
            {state.error ? (
              <p className="mb-3 text-sm text-destructive" role="alert">
                {state.error}
              </p>
            ) : null}
            {state.success ? (
              <p
                className="mb-3 text-sm text-green-600 dark:text-green-500"
                role="status"
              >
                Configuración restaurada desde archivos. Recarga la página si no ves
                los cambios.
              </p>
            ) : null}
            <Button
              type="submit"
              variant="destructive"
              disabled={isPending}
            >
              {isPending
                ? "Restaurando…"
                : "Restaurar configuración de archivo"}
            </Button>
          </form>
        ) : null}

        {source === "file" && state.success ? (
          <p className="text-sm text-green-600 dark:text-green-500" role="status">
            La configuración persistida ya fue eliminada.
          </p>
        ) : null}
      </div>
    </SettingsCard>
  );
}
