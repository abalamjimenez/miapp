"use client";

import { SettingsField } from "@/components/admin/site-settings-shared";
import { Checkbox } from "@/components/ui/checkbox";
import type { SiteSettingsDraft } from "@/lib/site-settings-preview";
import { updateDraft } from "@/components/admin/site-settings-shared";

type SiteSettingsRegistrationFieldProps = {
  draft: SiteSettingsDraft;
  onDraftChange: (updater: (d: SiteSettingsDraft) => SiteSettingsDraft) => void;
};

export function SiteSettingsRegistrationField({
  draft,
  onDraftChange,
}: SiteSettingsRegistrationFieldProps) {
  return (
    <SettingsField
      id="allow_public_registration"
      label="Permitir registro público"
      hint="Si está desactivado, nuevos usuarios no podrán registrarse desde la página pública."
    >
      <input
        type="hidden"
        name="allow_public_registration"
        value={draft.allow_public_registration ? "1" : "0"}
      />
      <label
        htmlFor="allow_public_registration_checkbox"
        className="flex items-start gap-3 rounded-md border border-border p-4 cursor-pointer hover:bg-muted/40"
      >
        <Checkbox
          id="allow_public_registration_checkbox"
          checked={draft.allow_public_registration}
          onCheckedChange={(checked) =>
            onDraftChange((d) =>
              updateDraft(d, "allow_public_registration", checked === true),
            )
          }
        />
        <span className="text-sm leading-relaxed text-muted-foreground">
          Permitir que visitantes se registren en{" "}
          <span className="font-mono text-foreground">/registro</span>. La
          Server Action también rechaza altas si está desactivado.
        </span>
      </label>
    </SettingsField>
  );
}
