import { getModuleByKey } from "@/lib/modules/module-helpers";
import { MODULES_CATALOG } from "@/lib/modules/modules-catalog";
import type { AppModuleDefinition, AppModuleKey } from "@/types/app-module";

export function isModuleEnabled(
  moduleKey: AppModuleKey,
  resolvedEnabledModules: readonly AppModuleKey[],
): boolean {
  return resolvedEnabledModules.includes(moduleKey);
}

/**
 * ¿Mostrar enlace de navegación?
 * Requiere módulo activo, entrada en catálogo y rol admin si aplica.
 */
export function canDisplayModuleNavigation(
  moduleKey: AppModuleKey,
  resolvedEnabledModules: readonly AppModuleKey[],
  options: { isAdmin?: boolean } = {},
): boolean {
  const definition = getModuleByKey(moduleKey);
  if (!definition?.navigation?.href) {
    return false;
  }
  if (!isModuleEnabled(moduleKey, resolvedEnabledModules)) {
    return false;
  }
  if (definition.adminOnly && !options.isAdmin) {
    return false;
  }
  return true;
}

/** Definiciones del catálogo que están activas en runtime. */
export function getVisibleModules(
  resolvedEnabledModules: readonly AppModuleKey[],
): AppModuleDefinition[] {
  return MODULES_CATALOG.filter((module) =>
    resolvedEnabledModules.includes(module.key),
  );
}

/** Módulos admin activos con navegación (users, audit, settings, …). */
export function getVisibleAdminModules(
  resolvedEnabledModules: readonly AppModuleKey[],
): AppModuleDefinition[] {
  return getVisibleModules(resolvedEnabledModules).filter(
    (module) => module.adminOnly && module.navigation?.href,
  );
}

export type DashboardModuleVisibility = {
  items: boolean;
  users: boolean;
  audit: boolean;
  settings: boolean;
};

export function getDashboardModuleVisibility(
  resolvedEnabledModules: readonly AppModuleKey[],
): DashboardModuleVisibility {
  return {
    items: isModuleEnabled("items", resolvedEnabledModules),
    users: isModuleEnabled("users", resolvedEnabledModules),
    audit: isModuleEnabled("audit", resolvedEnabledModules),
    settings: isModuleEnabled("settings", resolvedEnabledModules),
  };
}

export function hasAnyAdminDashboardAction(
  visibility: DashboardModuleVisibility,
): boolean {
  return visibility.users || visibility.audit || visibility.settings;
}
