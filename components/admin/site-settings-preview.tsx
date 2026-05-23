"use client";

import { AccentColorSwatch } from "@/components/branding/brand-accent";
import { LOGO_SIZE_LABELS } from "@/lib/brand-logo";
import { SettingsCard } from "@/components/admin/settings-card";
import {
  buildPreviewBusinessState,
  type SiteSettingsDraft,
  type SiteSettingsPreviewState,
} from "@/lib/site-settings-preview";
import { BUSINESS_TYPE_LABELS } from "@/lib/site-settings-labels";
import { isBusinessPresetKey } from "@/lib/business-presets";
import { moduleSetsEqual } from "@/lib/modules/module-runtime";
import { useMemo } from "react";

type SiteSettingsPreviewPanelProps = {
  draft: SiteSettingsDraft;
  current: SiteSettingsPreviewState;
};

function ChangedBadge({ changed }: { changed: boolean }) {
  if (!changed) return null;
  return (
    <span className="ml-2 inline-flex rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-200">
      cambió
    </span>
  );
}

function PreviewRow({
  label,
  currentValue,
  previewValue,
}: {
  label: string;
  currentValue: string;
  previewValue: string;
}) {
  const changed = currentValue !== previewValue;

  return (
    <div className="rounded-md border p-3 text-sm space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">
            Actual
          </p>
          <p className={changed ? "text-muted-foreground" : ""}>{currentValue}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">
            Vista previa
          </p>
          <p className={changed ? "font-medium" : ""}>
            {previewValue}
            <ChangedBadge changed={changed} />
          </p>
        </div>
      </div>
    </div>
  );
}

export function SiteSettingsPreviewPanel({
  draft,
  current,
}: SiteSettingsPreviewPanelProps) {
  const preview = useMemo(
    () => buildPreviewBusinessState(draft),
    [draft],
  );

  const businessTypeLabel = (type: string) =>
    isBusinessPresetKey(type)
      ? `${BUSINESS_TYPE_LABELS[type]} (${type})`
      : type;

  const modulesChanged = !moduleSetsEqual(
    preview.resolvedEnabledModules,
    current.resolvedEnabledModules,
  );

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
      <SettingsCard
        title="Vista previa"
        description="Impacto local si guardas ahora. No modifica la app hasta pulsar Guardar."
      >
        <div className="space-y-3">
          <PreviewRow
            label="allow_public_registration"
            currentValue={
              current.config.allowPublicRegistration ? "Sí" : "No"
            }
            previewValue={
              preview.config.allowPublicRegistration ? "Sí" : "No"
            }
          />
          <PreviewRow
            label="app_name"
            currentValue={current.config.appName}
            previewValue={preview.config.appName}
          />
          <PreviewRow
            label="app_short_name"
            currentValue={current.config.appShortName}
            previewValue={preview.config.appShortName}
          />
          <PreviewRow
            label="app_description"
            currentValue={current.config.appDescription}
            previewValue={preview.config.appDescription}
          />
          <PreviewRow
            label="business_type"
            currentValue={businessTypeLabel(current.config.business.type)}
            previewValue={businessTypeLabel(preview.config.business.type)}
          />
          <PreviewRow
            label="logo_text"
            currentValue={current.config.branding.logoText}
            previewValue={preview.config.branding.logoText}
          />
          <PreviewRow
            label="logo_image_url"
            currentValue={current.config.branding.logoImageUrl ?? "—"}
            previewValue={preview.config.branding.logoImageUrl ?? "—"}
          />
          <PreviewRow
            label="logo_size"
            currentValue={LOGO_SIZE_LABELS[current.config.branding.logoSize]}
            previewValue={LOGO_SIZE_LABELS[preview.config.branding.logoSize]}
          />
          <PreviewRow
            label="slogan"
            currentValue={current.config.branding.slogan ?? "—"}
            previewValue={preview.config.branding.slogan ?? "—"}
          />
          <PreviewRow
            label="accent_color"
            currentValue={current.config.branding.accentColor}
            previewValue={preview.config.branding.accentColor}
          />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Vista previa acento:</span>
            <AccentColorSwatch accentColor={preview.config.branding.accentColor} />
            <span className="font-mono">{preview.config.branding.accentColor}</span>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Módulo items (resultante)">
        <div className="space-y-3 text-sm">
          <PreviewRow
            label="Menú lateral"
            currentValue={current.sidebarLabel}
            previewValue={preview.sidebarLabel}
          />
          <PreviewRow
            label="label"
            currentValue={current.itemsModule.label}
            previewValue={preview.itemsModule.label}
          />
          <PreviewRow
            label="singularLabel"
            currentValue={current.itemsModule.singularLabel}
            previewValue={preview.itemsModule.singularLabel}
          />
          <PreviewRow
            label="description"
            currentValue={current.itemsModule.description}
            previewValue={preview.itemsModule.description}
          />
          <PreviewRow
            label="Dashboard"
            currentValue={`Resumen de ${current.itemsModule.label.toLowerCase()}`}
            previewValue={preview.dashboardSummary}
          />
        </div>
      </SettingsCard>

      <SettingsCard title="Preset y campos activos">
        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">Preset:</span>
            <span className="font-mono text-xs">{preview.activeBusinessType}</span>
            {current.activeBusinessType !== preview.activeBusinessType ? (
              <ChangedBadge changed />
            ) : null}
          </div>
          <ul className="space-y-1.5">
            {preview.moduleFields.map((field) => (
              <li
                key={field.name}
                className="flex flex-wrap items-center gap-2 rounded border px-2 py-1.5 text-xs"
              >
                <span className="font-medium">{field.label}</span>
                <span className="text-muted-foreground">({field.type})</span>
                {!field.persisted ? (
                  <span className="rounded bg-muted px-1.5 py-0.5">solo UI</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </SettingsCard>

      <SettingsCard title="Módulos activos">
        <div className="space-y-3 text-sm">
          <p className="text-xs text-muted-foreground">
            Vista previa local. Coincide con el menú lateral tras guardar. Las
            rutas desactivadas redirigen a Administración con aviso (11D).
          </p>
          <div className="rounded-md border p-3">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-2">
              Actual
            </p>
            {current.activeModuleLabels.length === 0 ? (
              <p className="text-muted-foreground">—</p>
            ) : (
              <ul className="space-y-1">
                {current.activeModuleLabels.map((label) => (
                  <li key={`current-${label}`}>{label}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-md border p-3">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-2">
              Vista previa
            </p>
            {preview.activeModuleLabels.length === 0 ? (
              <p className="text-muted-foreground">—</p>
            ) : (
              <ul className="space-y-1">
                {preview.activeModuleLabels.map((label) => (
                  <li
                    key={`preview-${label}`}
                    className={
                      current.activeModuleLabels.includes(label)
                        ? ""
                        : "font-medium"
                    }
                  >
                    {label}
                    {!current.activeModuleLabels.includes(label) ? (
                      <ChangedBadge changed />
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            {modulesChanged ? (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                Los módulos activos cambiarán al guardar (menú y dashboard).
                Rutas desactivadas quedarán bloqueadas (11D).
              </p>
            ) : null}
          </div>
        </div>
      </SettingsCard>
    </div>
  );
}
