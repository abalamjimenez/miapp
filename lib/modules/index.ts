/**
 * Catálogo centralizado de módulos (Fase 11A).
 * @see lib/modules/modules-catalog.ts
 *
 * Nota: `lib/modules.ts` (raíz) sigue exportando textos síncronos del módulo items.
 */
export { MODULES_CATALOG } from "@/lib/modules/modules-catalog";
export {
  getAllModules,
  getDefaultEnabledModules,
  getModuleByKey,
  getModulesByCategory,
  getModulesForBusinessPreset,
  getModulesForBusinessType,
  isModuleAvailableForBusinessType,
} from "@/lib/modules/module-helpers";
export {
  getEnabledModuleDisplayLabels,
  getModuleDisplayLabel,
} from "@/lib/modules/module-labels";
export {
  buildAdminNavItems,
  buildPrivateNavItems,
  getDashboardAdminModuleLabels,
} from "@/lib/modules/build-runtime-navigation";
export {
  canDisplayModuleNavigation,
  getDashboardModuleVisibility,
  getVisibleAdminModules,
  getVisibleModules,
  hasAnyAdminDashboardAction,
  isModuleEnabled,
} from "@/lib/modules/module-visibility";
export {
  canAccessModuleRoute,
  ensureEnabledModuleForAction,
  getDisabledModuleRedirect,
  getModuleGuardLabel,
  getModuleKeyForPath,
  isModuleRouteEnabled,
  MODULE_DISABLED_SEARCH_PARAM,
  parseModuleDisabledParam,
  requireEnabledModule,
  requireEnabledModuleForExport,
} from "@/lib/modules/module-guards";
export {
  isAppModuleKey,
  isModuleComingSoon,
  isModuleToggleable,
  mergeRequiredModules,
  moduleSetsEqual,
  normalizeEnabledModules,
  resolveEnabledModules,
  validateEnabledModules,
} from "@/lib/modules/module-runtime";
