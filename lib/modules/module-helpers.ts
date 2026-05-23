import { resolveBusinessPresetKey } from "@/lib/business-config";
import { MODULES_CATALOG } from "@/lib/modules/modules-catalog";
import type {
  AppModuleCategory,
  AppModuleDefinition,
  AppModuleKey,
} from "@/types/app-module";
import type { BusinessPresetKey } from "@/types/business";

export function getAllModules(): AppModuleDefinition[] {
  return [...MODULES_CATALOG];
}

export function getModuleByKey(key: AppModuleKey): AppModuleDefinition | undefined {
  return MODULES_CATALOG.find((module) => module.key === key);
}

export function getModulesByCategory(
  category: AppModuleCategory,
): AppModuleDefinition[] {
  return MODULES_CATALOG.filter((module) => module.category === category);
}

/** Módulos disponibles para un tipo de negocio (usa fallback de preset si aplica). */
export function getModulesForBusinessType(
  businessType: string,
): AppModuleDefinition[] {
  const presetKey = resolveBusinessPresetKey(businessType);
  return getModulesForBusinessPreset(presetKey);
}

export function getModulesForBusinessPreset(
  presetKey: BusinessPresetKey,
): AppModuleDefinition[] {
  return MODULES_CATALOG.filter((module) =>
    (module.availableIn as readonly BusinessPresetKey[]).includes(presetKey),
  );
}

/** Claves habilitadas por defecto para el tipo de negocio. */
export function getDefaultEnabledModules(
  businessType: string,
): AppModuleKey[] {
  return getModulesForBusinessType(businessType)
    .filter((module) => module.defaultEnabled)
    .map((module) => module.key);
}

export function isModuleAvailableForBusinessType(
  moduleKey: AppModuleKey,
  businessType: string,
): boolean {
  return getModulesForBusinessType(businessType).some(
    (module) => module.key === moduleKey,
  );
}
