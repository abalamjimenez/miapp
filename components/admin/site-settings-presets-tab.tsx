"use client";

import { SettingsCard } from "@/components/admin/settings-card";
import {
  businessPresets,
  isBusinessPresetKey,
} from "@/lib/business-presets";
import { BUSINESS_TYPE_LABELS } from "@/lib/site-settings-labels";
import {
  buildPreviewBusinessState,
  type SiteSettingsDraft,
} from "@/lib/site-settings-preview";
import { BUSINESS_PRESET_KEYS, type BusinessPresetKey } from "@/types/business";
import { useMemo } from "react";

const PRESET_DISPLAY_NAMES: Record<BusinessPresetKey, string> = {
  beauty_salon: "Salón de belleza",
  restaurant: "Restaurante",
  ecommerce: "E-commerce",
};

type SiteSettingsPresetsTabProps = {
  draft: SiteSettingsDraft;
};

export function SiteSettingsPresetsTab({ draft }: SiteSettingsPresetsTabProps) {
  const preview = useMemo(() => buildPreviewBusinessState(draft), [draft]);
  const activeKey = preview.activeBusinessType;

  const presetSlogan =
    isBusinessPresetKey(activeKey) && businessPresets[activeKey]
      ? businessPresets[activeKey].branding.slogan
      : null;

  return (
    <div className="space-y-6">
      <SettingsCard
        title="Preset resultante"
        description="Según el draft del formulario (local). Guarda para aplicar en runtime."
      >
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
              {activeKey}
            </span>
            {isBusinessPresetKey(activeKey) ? (
              <span className="text-muted-foreground">
                {BUSINESS_TYPE_LABELS[activeKey]}
              </span>
            ) : null}
          </div>
          {presetSlogan ? (
            <p className="text-muted-foreground">{presetSlogan}</p>
          ) : null}
          <dl className="grid gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Módulo (label)</dt>
              <dd className="font-medium">{preview.itemsModule.label}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Singular</dt>
              <dd className="font-medium">{preview.itemsModule.singularLabel}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Descripción</dt>
              <dd>{preview.itemsModule.description}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Menú lateral</dt>
              <dd>{preview.sidebarLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Dashboard</dt>
              <dd>{preview.dashboardSummary}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Color de acento</dt>
              <dd className="font-mono text-xs">
                {preview.config.branding.accentColor}
              </dd>
            </div>
          </dl>
        </div>
      </SettingsCard>

      <SettingsCard title="Campos runtime (/items)">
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
      </SettingsCard>

      <SettingsCard title="Presets disponibles">
        <ul className="space-y-3 text-sm">
          {BUSINESS_PRESET_KEYS.map((key) => {
            const preset = businessPresets[key];
            const isActive = key === activeKey;

            return (
              <li
                key={key}
                className={`rounded-md border p-3 ${isActive ? "border-primary bg-primary/5" : ""}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold">{key}</span>
                  <span className="text-muted-foreground">
                    {PRESET_DISPLAY_NAMES[key]}
                  </span>
                  {isActive ? (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">
                      resultante
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-muted-foreground text-xs">
                  {preset.branding.slogan}
                </p>
                <p className="mt-1 text-xs">
                  Módulo: <strong>{preset.modules.items.label}</strong>
                </p>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          Tipos sin preset completo (diary, music_group, admin_system) usan
          fallback beauty_salon para campos hasta definirlos en business-presets.ts.
        </p>
      </SettingsCard>
    </div>
  );
}
