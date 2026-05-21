"use client";

import type { ResetSiteSettingsState } from "@/app/(app)/admin/settings/actions";
import { SettingsCard } from "@/components/admin/settings-card";
import { Button } from "@/components/ui/button";
import type { SiteConfigSource } from "@/types/site-settings";

export const SITE_SETTINGS_RESET_FORM_ID = "site-settings-reset-form";

export const RESET_CONFIRM_MESSAGE =
  "Esto eliminará la configuración persistida y restaurará la configuración desde archivos (lib/site-config.ts y presets). ¿Continuar?";

type SiteSettingsResetPanelProps = {
  source: SiteConfigSource;
  settingsId?: string | null;
  formId: string;
  state: ResetSiteSettingsState;
  isPending: boolean;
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

/**
 * Panel de reset. El <form> real debe vivir FUERA del formulario de guardado
 * (ver site-settings-editor) para evitar forms anidados.
 */
export function SiteSettingsResetPanel({
  source,
  settingsId,
  formId,
  state,
  isPending,
}: SiteSettingsResetPanelProps) {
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

        {state.error ? (
          <p className="text-sm text-destructive" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p
            className="text-sm text-green-600 dark:text-green-500"
            role="status"
          >
            Configuración restaurada desde archivos.
          </p>
        ) : null}

        {source === "database" ? (
          <Button
            type="submit"
            form={formId}
            variant="destructive"
            disabled={isPending}
          >
            {isPending
              ? "Restaurando…"
              : "Restaurar configuración de archivo"}
          </Button>
        ) : null}
      </div>
    </SettingsCard>
  );
}

export function handleResetFormSubmit(event: React.FormEvent<HTMLFormElement>) {
  if (!confirm(RESET_CONFIRM_MESSAGE)) {
    event.preventDefault();
  }
}
