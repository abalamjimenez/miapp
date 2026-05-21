"use client";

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
  const logoText = config.branding.logoText;
  const slogan = config.branding.slogan;

  return (
    <div
      className="rounded-lg border bg-gradient-to-b from-muted/50 to-background p-6 space-y-3"
      aria-label="Vista previa de branding"
    >
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Vista previa
      </p>
      <div className="space-y-1">
        <p className="text-xl font-semibold tracking-tight">{logoText}</p>
        {slogan ? (
          <p className="text-sm text-muted-foreground">{slogan}</p>
        ) : (
          <p className="text-sm italic text-muted-foreground">Sin slogan</p>
        )}
      </div>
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
