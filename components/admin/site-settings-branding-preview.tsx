"use client";

import { BrandLogo } from "@/components/branding/brand-logo";
import {
  AccentColorSwatch,
  BrandAccentBadge,
  BrandAccentButton,
} from "@/components/branding/brand-accent";
import { buildPreviewConfigFromDraft } from "@/lib/site-settings-preview";
import type { SiteSettingsDraft } from "@/lib/site-settings-preview";
import { useMemo } from "react";

type SiteSettingsBrandingPreviewProps = {
  draft: SiteSettingsDraft;
};

export function SiteSettingsBrandingPreview({
  draft,
}: SiteSettingsBrandingPreviewProps) {
  const config = useMemo(() => buildPreviewConfigFromDraft(draft), [draft]);
  const slogan = config.branding.slogan;
  const accentColor = config.branding.accentColor;

  return (
    <div
      className="rounded-lg border bg-gradient-to-b from-muted/50 to-background p-6 space-y-4"
      aria-label="Vista previa de branding"
    >
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Vista previa
      </p>

      <BrandLogo
        logoText={config.branding.logoText}
        appName={config.appName}
        accentColor={accentColor}
        logoImageUrl={config.branding.logoImageUrl}
        logoSize={config.branding.logoSize}
        variant="full"
        href={null}
      />
      {config.branding.logoImageUrl ? (
        <p className="text-xs text-muted-foreground font-mono truncate">
          {config.branding.logoImageUrl}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Sin URL de imagen — se usa la inicial.
        </p>
      )}

      {slogan ? (
        <p className="text-sm text-muted-foreground">{slogan}</p>
      ) : (
        <p className="text-sm italic text-muted-foreground">Sin slogan</p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <AccentColorSwatch accentColor={accentColor} />
        <span className="font-mono text-xs">{accentColor}</span>
        <BrandAccentBadge accentColor={accentColor}>Acento</BrandAccentBadge>
      </div>
      <BrandAccentButton accentColor={accentColor} type="button" className="w-fit">
        Botón principal
      </BrandAccentButton>
      <div className="border-t pt-3 text-xs text-muted-foreground space-y-1">
        <p>
          <span className="font-medium text-foreground">Metadata:</span>{" "}
          {config.appName}
        </p>
        {config.appShortName ? (
          <p>
            <span className="font-medium text-foreground">Corto:</span>{" "}
            {config.appShortName}
          </p>
        ) : null}
      </div>
    </div>
  );
}
