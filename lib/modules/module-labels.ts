import { getModuleByKey } from "@/lib/modules/module-helpers";
import type { AppModuleKey } from "@/types/app-module";

/** Label visible en settings/preview (items usa el preset de negocio). */
export function getModuleDisplayLabel(
  key: AppModuleKey,
  itemsLabel?: string,
): string {
  if (key === "items" && itemsLabel) {
    return itemsLabel;
  }
  return getModuleByKey(key)?.label ?? key;
}

export function getEnabledModuleDisplayLabels(
  keys: AppModuleKey[],
  itemsLabel: string,
): string[] {
  return keys.map((key) => getModuleDisplayLabel(key, itemsLabel));
}
