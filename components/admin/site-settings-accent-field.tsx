"use client";

import { SettingsField } from "@/components/admin/site-settings-shared";
import {
  AccentColorSwatch,
  BrandAccentBadge,
  BrandAccentButton,
} from "@/components/branding/brand-accent";
import { getPresetAccentColor, normalizeHexColor } from "@/lib/accent-color";
import { Input } from "@/components/ui/input";
import type { SiteSettingsDraft } from "@/lib/site-settings-preview";
import { buildPreviewConfigFromDraft } from "@/lib/site-settings-preview";
import { useMemo } from "react";

type SiteSettingsAccentFieldProps = {
  draft: SiteSettingsDraft;
  onAccentChange: (value: string) => void;
};

export function SiteSettingsAccentField({
  draft,
  onAccentChange,
}: SiteSettingsAccentFieldProps) {
  const previewAccent = useMemo(() => {
    return buildPreviewConfigFromDraft(draft).branding.accentColor;
  }, [draft]);

  const presetAccent = getPresetAccentColor(draft.business_type);

  function handleColorInput(value: string) {
    onAccentChange(value);
  }

  function handleHexInput(value: string) {
    const normalized = normalizeHexColor(value);
    onAccentChange(normalized ?? value);
  }

  return (
    <div className="space-y-4">
      <SettingsField
        id="accent_color"
        label="Color de acento"
        hint={`Vacío = preset del negocio (${presetAccent}). Formato #rrggbb.`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <input
            id="accent_color_picker"
            type="color"
            value={
              normalizeHexColor(draft.accent_color) ?? previewAccent
            }
            onChange={(e) => handleColorInput(e.target.value)}
            className="h-10 w-14 cursor-pointer rounded border border-input bg-transparent p-0.5"
            aria-label="Selector de color"
          />
          <Input
            id="accent_color"
            name="accent_color"
            value={draft.accent_color}
            onChange={(e) => handleHexInput(e.target.value)}
            placeholder={presetAccent}
            className="font-mono max-w-[8rem]"
          />
          <AccentColorSwatch accentColor={previewAccent} />
          <span className="font-mono text-xs text-muted-foreground">
            {previewAccent}
          </span>
        </div>
      </SettingsField>

      <div className="rounded-lg border p-4 space-y-3">
        <p className="text-xs font-medium text-muted-foreground">
          Preview del acento
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <BrandAccentBadge accentColor={previewAccent}>
            Badge ejemplo
          </BrandAccentBadge>
          <BrandAccentButton accentColor={previewAccent} type="button">
            Botón principal
          </BrandAccentButton>
        </div>
      </div>
    </div>
  );
}
