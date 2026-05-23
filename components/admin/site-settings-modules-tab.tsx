"use client";

import { updateDraft } from "@/components/admin/site-settings-shared";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { getModuleDisplayLabel } from "@/lib/modules/module-labels";
import { getModulesForBusinessType } from "@/lib/modules/module-helpers";
import {
  isModuleComingSoon,
  isModuleToggleable,
  validateEnabledModules,
} from "@/lib/modules/module-runtime";
import type { SiteSettingsDraft } from "@/lib/site-settings-preview";
import type { AppModuleCategory, AppModuleKey } from "@/types/app-module";

const CATEGORY_LABELS: Record<AppModuleCategory, string> = {
  core: "Core",
  admin: "Admin",
  business: "Business",
  future: "Future",
};

type SiteSettingsModulesTabProps = {
  draft: SiteSettingsDraft;
  onDraftChange: React.Dispatch<React.SetStateAction<SiteSettingsDraft>>;
  itemsModuleLabel: string;
};

export function SiteSettingsModulesTab({
  draft,
  onDraftChange,
  itemsModuleLabel,
}: SiteSettingsModulesTabProps) {
  const availableModules = getModulesForBusinessType(draft.business_type);

  function handleToggle(key: AppModuleKey, checked: boolean) {
    onDraftChange((current) => {
      const nextKeys = checked
        ? [...current.enabled_modules, key]
        : current.enabled_modules.filter((moduleKey) => moduleKey !== key);

      return {
        ...current,
        enabled_modules: validateEnabledModules(nextKeys, current.business_type),
      };
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Activa o desactiva módulos disponibles para el tipo de negocio actual.
        Tras guardar, el menú lateral y el dashboard reflejan los módulos activos.
        Las rutas de módulos desactivados quedan bloqueadas (Fase 11D).
      </p>

      <ul className="space-y-3">
        {availableModules.map((module) => {
          const isChecked = draft.enabled_modules.includes(module.key);
          const toggleable = isModuleToggleable(module);
          const comingSoon = isModuleComingSoon(module);
          const displayLabel = getModuleDisplayLabel(
            module.key,
            itemsModuleLabel,
          );

          return (
            <li
              key={module.key}
              className="flex gap-3 rounded-lg border p-4 items-start"
            >
              <Checkbox
                id={`module-${module.key}`}
                checked={module.required || isChecked}
                disabled={!toggleable}
                onCheckedChange={(value) =>
                  handleToggle(module.key, value === true)
                }
                className="mt-0.5"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Label
                    htmlFor={`module-${module.key}`}
                    className={
                      toggleable
                        ? "font-medium cursor-pointer"
                        : "font-medium text-muted-foreground"
                    }
                  >
                    {displayLabel}
                  </Label>
                  <Badge variant="secondary" className="text-[10px]">
                    {CATEGORY_LABELS[module.category]}
                  </Badge>
                  {module.required ? (
                    <Badge variant="outline" className="text-[10px]">
                      Obligatorio
                    </Badge>
                  ) : null}
                  {comingSoon ? (
                    <Badge variant="outline" className="text-[10px]">
                      Próximamente
                    </Badge>
                  ) : null}
                  {isChecked && !module.required && !comingSoon ? (
                    <Badge className="text-[10px]">Activo</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {module.description}
                </p>
                {module.required ? (
                  <p className="text-xs text-muted-foreground">
                    Obligatorio — no se puede desactivar.
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
