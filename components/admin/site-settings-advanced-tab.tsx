"use client";

import { SiteSettingsReset } from "@/components/admin/site-settings-reset";
import { SettingsCard, SettingsDefinitionList } from "@/components/admin/settings-card";
import type { SiteSettings } from "@/types/site-settings";
import type { SiteConfigSource } from "@/types/site-settings";

type SiteSettingsAdvancedTabProps = {
  source: SiteConfigSource;
  settingsId?: string | null;
  databaseOverrides: (keyof SiteSettings)[];
  configuredBusinessType: string;
  activeBusinessType: string;
  runtimeItemsLabel: string;
  fileItemsLabel: string;
  usesPresetFallback: boolean;
  fileBusinessType: string;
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

const FUTURE_EXTENSIONS = [
  "Colores y tema",
  "Logo (upload)",
  "Redes sociales",
  "SEO (metadata avanzada)",
  "Contacto y WhatsApp",
] as const;

export function SiteSettingsAdvancedTab({
  source,
  settingsId,
  databaseOverrides,
  configuredBusinessType,
  activeBusinessType,
  runtimeItemsLabel,
  fileItemsLabel,
  usesPresetFallback,
  fileBusinessType,
}: SiteSettingsAdvancedTabProps) {
  return (
    <div className="space-y-6">
      <SiteSettingsReset source={source} settingsId={settingsId} />

      <SettingsCard
        title="Resolución técnica"
        description="Origen híbrido y comparación runtime vs archivos síncronos."
      >
        <SettingsDefinitionList
          items={[
            {
              label: "Origen al leer",
              value: <SourceBadge source={source} />,
            },
            {
              label: "Fila site_settings",
              value: settingsId ? (
                <span className="font-mono text-xs">{settingsId}</span>
              ) : (
                <span className="text-muted-foreground">No existe</span>
              ),
            },
            {
              label: "Overrides desde DB",
              value:
                databaseOverrides.length > 0 ? (
                  <span className="font-mono text-xs">
                    {databaseOverrides.join(", ")}
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                ),
            },
            {
              label: "business.type (configurado)",
              value: (
                <span className="font-mono text-xs">{configuredBusinessType}</span>
              ),
            },
            {
              label: "Preset activo (runtime)",
              value: (
                <span className="font-mono text-xs">{activeBusinessType}</span>
              ),
            },
            {
              label: "site-config.business.type",
              value: <span className="font-mono text-xs">{fileBusinessType}</span>,
            },
            {
              label: "Menú items",
              value: (
                <span>
                  Runtime: <strong>{runtimeItemsLabel}</strong> · Archivo:{" "}
                  <strong>{fileItemsLabel}</strong>
                </span>
              ),
            },
            ...(usesPresetFallback
              ? [
                  {
                    label: "Nota preset",
                    value: (
                      <span className="text-muted-foreground text-sm">
                        Tipo sin preset propio → fallback{" "}
                        <span className="font-mono text-xs">
                          {activeBusinessType}
                        </span>
                      </span>
                    ),
                  },
                ]
              : []),
          ]}
        />
      </SettingsCard>

      <SettingsCard
        title="Próximas extensiones"
        description="Espacio reservado en la estructura de tabs para futuras fases."
      >
        <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
          {FUTURE_EXTENSIONS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </SettingsCard>
    </div>
  );
}
