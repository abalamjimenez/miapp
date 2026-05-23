import type { BusinessPresetKey } from "@/types/business";

/** Claves de módulos registrados en el catálogo centralizado (Fase 11A). */
export const APP_MODULE_KEYS = [
  "items",
  "users",
  "audit",
  "settings",
  "branches",
] as const;

export type AppModuleKey = (typeof APP_MODULE_KEYS)[number];

export const APP_MODULE_CATEGORIES = [
  "core",
  "admin",
  "business",
  "future",
] as const;

export type AppModuleCategory = (typeof APP_MODULE_CATEGORIES)[number];

/** Identificador de icono para navegación futura (sin resolver componentes aún). */
export const APP_MODULE_ICON_KEYS = [
  "package",
  "users",
  "shield",
  "settings",
  "store",
] as const;

export type AppModuleIconKey = (typeof APP_MODULE_ICON_KEYS)[number];

export type AppModuleNavigation = {
  href: string;
  icon: AppModuleIconKey;
};

export type AppModuleDefinition = {
  key: AppModuleKey;
  label: string;
  description: string;
  category: AppModuleCategory;
  /** Solo accesible con rol admin/superadmin (rutas /admin/*). */
  adminOnly: boolean;
  /** No se podrá desactivar en fases futuras de activación dinámica. */
  required: boolean;
  /** Habilitado por defecto si el módulo está disponible para el negocio. */
  defaultEnabled: boolean;
  /** Visible pero no activable aún (p. ej. sucursales). */
  comingSoon?: boolean;
  /** Presets de negocio en los que el módulo puede usarse. */
  availableIn: readonly BusinessPresetKey[];
  navigation?: AppModuleNavigation;
};
