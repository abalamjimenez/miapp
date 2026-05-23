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
