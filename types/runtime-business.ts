import type { ItemsModuleConfig } from "@/types/business";
import type { AppModuleDefinition, AppModuleKey } from "@/types/app-module";
import type { ModuleFieldConfig } from "@/types/module-field";
import type { SiteConfigSource } from "@/types/site-settings";

export type RuntimeNavItem = {
  label: string;
  href: string;
};

/** Snapshot serializable para navegación y módulo items en runtime */
export type RuntimeBusinessSnapshot = {
  source: SiteConfigSource;
  activeBusinessType: string;
  itemsModule: ItemsModuleConfig;
  moduleFields: ModuleFieldConfig[];
  privateNavItems: RuntimeNavItem[];
  adminNavItems: RuntimeNavItem[];
  /** Módulos del catálogo disponibles para el preset activo (Fase 11A). */
  availableModules: AppModuleDefinition[];
  /** Claves habilitadas por defecto según catálogo y preset. */
  defaultEnabledModules: AppModuleKey[];
  /** Módulos activos resueltos (DB → defaults → required). Fase 11B. */
  resolvedEnabledModules: AppModuleKey[];
  /** Valor crudo en DB; null = fallback a defaults. */
  enabledModules: string[] | null;
};
