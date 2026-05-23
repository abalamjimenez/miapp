import {
  getDefaultEnabledModules,
  getModuleByKey,
  getModulesForBusinessType,
} from "@/lib/modules/module-helpers";
import { APP_MODULE_KEYS, type AppModuleKey } from "@/types/app-module";

export function isAppModuleKey(value: string): value is AppModuleKey {
  return (APP_MODULE_KEYS as readonly string[]).includes(value);
}

/** Asegura que los módulos obligatorios estén siempre incluidos. */
export function mergeRequiredModules(
  enabledKeys: AppModuleKey[],
  businessType: string,
): AppModuleKey[] {
  const available = getModulesForBusinessType(businessType);
  const requiredKeys = available
    .filter((module) => module.required)
    .map((module) => module.key);

  const merged = new Set<AppModuleKey>([...enabledKeys, ...requiredKeys]);
  return [...merged].filter((key) =>
    available.some((module) => module.key === key),
  );
}

/**
 * Valida y normaliza claves desde DB o formulario.
 * Ignora inexistentes, duplicados y módulos no disponibles para el negocio.
 */
export function validateEnabledModules(
  rawKeys: string[] | null | undefined,
  businessType: string,
): AppModuleKey[] {
  const available = getModulesForBusinessType(businessType);
  const availableKeys = new Set(available.map((module) => module.key));
  const activatableKeys = new Set(
    available
      .filter((module) => !module.comingSoon && module.category !== "future")
      .map((module) => module.key),
  );

  const normalized: AppModuleKey[] = [];

  if (rawKeys?.length) {
    for (const raw of rawKeys) {
      if (!isAppModuleKey(raw)) {
        continue;
      }
      if (!availableKeys.has(raw)) {
        continue;
      }
      if (!activatableKeys.has(raw) && !getModuleByKey(raw)?.required) {
        continue;
      }
      if (!normalized.includes(raw)) {
        normalized.push(raw);
      }
    }
  }

  return mergeRequiredModules(normalized, businessType);
}

/**
 * Resuelve módulos activos: DB → fallback a defaults del preset → required.
 */
export function resolveEnabledModules(
  businessType: string,
  dbEnabledModules: string[] | null | undefined,
): AppModuleKey[] {
  if (dbEnabledModules && dbEnabledModules.length > 0) {
    return validateEnabledModules(dbEnabledModules, businessType);
  }

  const defaults = getDefaultEnabledModules(businessType);
  return mergeRequiredModules(defaults, businessType);
}
