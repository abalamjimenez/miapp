import {
  getDefaultEnabledModules,
  getModuleByKey,
  getModulesForBusinessType,
} from "@/lib/modules/module-helpers";
import { APP_MODULE_KEYS, type AppModuleKey } from "@/types/app-module";
import type { AppModuleDefinition } from "@/types/app-module";

export function isAppModuleKey(value: string): value is AppModuleKey {
  return (APP_MODULE_KEYS as readonly string[]).includes(value);
}

export function isModuleComingSoon(module: AppModuleDefinition): boolean {
  return Boolean(module.comingSoon) || module.category === "future";
}

/** Módulo que el admin puede activar/desactivar en settings (11B). */
export function isModuleToggleable(module: AppModuleDefinition): boolean {
  return !module.required && !isModuleComingSoon(module);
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
 * Ignora inexistentes, duplicados, future/comingSoon y módulos no disponibles.
 */
export function validateEnabledModules(
  rawKeys: string[] | null | undefined,
  businessType: string,
): AppModuleKey[] {
  const available = getModulesForBusinessType(businessType);
  const availableKeys = new Set(available.map((module) => module.key));

  const normalized: AppModuleKey[] = [];

  if (rawKeys?.length) {
    for (const raw of rawKeys) {
      if (!isAppModuleKey(raw)) {
        continue;
      }
      if (!availableKeys.has(raw)) {
        continue;
      }
      const definition = getModuleByKey(raw);
      if (!definition) {
        continue;
      }
      if (isModuleComingSoon(definition) && !definition.required) {
        continue;
      }
      if (!normalized.includes(raw)) {
        normalized.push(raw);
      }
    }
  }

  return mergeRequiredModules(normalized, businessType);
}

/** Array estable para persistir en `site_settings.enabled_modules`. */
export function normalizeEnabledModules(
  rawKeys: string[] | null | undefined,
  businessType: string,
): AppModuleKey[] {
  return validateEnabledModules(rawKeys, businessType);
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

export function moduleSetsEqual(
  a: readonly AppModuleKey[],
  b: readonly AppModuleKey[],
): boolean {
  if (a.length !== b.length) {
    return false;
  }
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((key, index) => key === sortedB[index]);
}
