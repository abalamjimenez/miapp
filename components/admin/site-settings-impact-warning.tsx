"use client";

import { Badge } from "@/components/ui/badge";
import {
  detectImportantSettingsChanges,
  IMPACT_LABELS,
  type ImportantSettingsChanges,
} from "@/lib/site-settings-important-changes";
import { BUSINESS_TYPE_LABELS } from "@/lib/site-settings-labels";
import { isBusinessPresetKey } from "@/lib/business-presets";
import type {
  SiteSettingsDraft,
  SiteSettingsPreviewState,
} from "@/lib/site-settings-preview";

type SiteSettingsImpactWarningProps = {
  draft: SiteSettingsDraft;
  current: SiteSettingsPreviewState;
  changes?: ImportantSettingsChanges;
};

function businessTypeLabel(type: string) {
  return isBusinessPresetKey(type)
    ? `${BUSINESS_TYPE_LABELS[type]} (${type})`
    : type;
}

export function SiteSettingsImpactWarning({
  draft,
  current,
  changes: changesProp,
}: SiteSettingsImpactWarningProps) {
  const changes =
    changesProp ?? detectImportantSettingsChanges(current, draft);

  if (!changes.hasImportantChanges) {
    return null;
  }

  return (
    <div
      className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm space-y-3"
      role="status"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className="border-amber-600/50 text-amber-900 dark:text-amber-100"
        >
          Cambio importante
        </Badge>
        {changes.businessTypeChanged ? (
          <span className="text-xs text-muted-foreground">
            {businessTypeLabel(changes.previousBusinessType)} →{" "}
            {businessTypeLabel(changes.nextBusinessType)}
          </span>
        ) : null}
      </div>

      {changes.businessTypeChanged ? (
        <p className="font-medium text-amber-950 dark:text-amber-50">
          Cambiar el tipo de negocio actualizará automáticamente:
        </p>
      ) : (
        <p className="font-medium text-amber-950 dark:text-amber-50">
          Cambiar el branding principal afectará:
        </p>
      )}

      <ul className="list-disc pl-5 space-y-1 text-amber-950/90 dark:text-amber-50/90">
        {changes.impacts.map((impact) => (
          <li key={impact}>{IMPACT_LABELS[impact]}</li>
        ))}
      </ul>

      <p className="text-xs text-muted-foreground">
        Revisa la vista previa antes de guardar. La app no cambia hasta confirmar
        y pulsar Guardar.
      </p>
    </div>
  );
}
