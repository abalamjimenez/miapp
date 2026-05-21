import type { ItemsModuleConfig } from "@/types/business";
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
};
