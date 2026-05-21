import type { ModuleFieldConfig } from "@/types/module-field";

/** Presets con configuración completa en `lib/business-presets.ts` */
export const BUSINESS_PRESET_KEYS = [
  "beauty_salon",
  "restaurant",
  "ecommerce",
] as const;

export type BusinessPresetKey = (typeof BUSINESS_PRESET_KEYS)[number];

/**
 * Tipos de negocio soportados en `site.business.type`.
 * Los que aún no tienen preset usan `beauty_salon` como fallback.
 */
export const BUSINESS_TYPES = [
  ...BUSINESS_PRESET_KEYS,
  "diary",
  "music_group",
  "admin_system",
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];

export type ItemsModulePresetInput = {
  label: string;
  singularLabel: string;
  description: string;
  createHint?: string;
  editHint?: string;
};

export type ItemsModuleConfig = {
  label: string;
  singularLabel: string;
  description: string;
  createLabel: string;
  editLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  tableTitle: string;
  actions: {
    create: string;
    update: string;
    delete: string;
    edit: string;
  };
  feedback: {
    created: string;
    updated: string;
    createHint: string;
    editHint: string;
  };
};

export type BusinessPreset = {
  branding: {
    slogan: string;
    accentColor: string;
  };
  modules: {
    items: ItemsModulePresetInput;
  };
  fields: {
    items: readonly ModuleFieldConfig[];
  };
};
