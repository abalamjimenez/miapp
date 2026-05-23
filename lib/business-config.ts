import {
  businessPresets,
  DEFAULT_BUSINESS_TYPE,
  isBusinessPresetKey,
} from "@/lib/business-presets";
import { DEFAULT_LOGO_SIZE } from "@/lib/brand-logo";
import { siteConfig } from "@/lib/site-config";
import type { ResolvedSiteConfig } from "@/types/site-settings";
import type {
  BusinessPresetKey,
  ItemsModuleConfig,
  ItemsModulePresetInput,
} from "@/types/business";
import type { ModuleFieldConfig } from "@/types/module-field";

export type SiteConfigLike = ResolvedSiteConfig;

export function resolveBusinessPresetKey(
  type: string = siteConfig.business.type,
): BusinessPresetKey {
  return isBusinessPresetKey(type) ? type : DEFAULT_BUSINESS_TYPE;
}

/** Construye site + modules + fields desde una config (archivo o híbrida DB) */
export function buildResolvedBusinessState(config: SiteConfigLike) {
  const activeBusinessType = resolveBusinessPresetKey(config.business.type);
  const activeBusinessPreset = businessPresets[activeBusinessType];

  const branding = config.branding;
  const slogan =
    branding.slogan ?? activeBusinessPreset.branding.slogan;
  const accentColor =
    branding.accentColor ?? activeBusinessPreset.branding.accentColor;

  return {
    activeBusinessType,
    activeBusinessPreset,
    site: {
      ...config,
      branding: {
        logoText: branding.logoText,
        slogan,
        accentColor,
        logoImageUrl: branding.logoImageUrl ?? null,
        logoSize: branding.logoSize ?? DEFAULT_LOGO_SIZE,
      },
    },
    modules: {
      items: createItemsModule(activeBusinessPreset.modules.items),
    },
    moduleFields: {
      items: activeBusinessPreset.fields.items,
    },
  };
}

const fileBusinessState = buildResolvedBusinessState({
  appName: siteConfig.appName,
  appShortName: siteConfig.appShortName,
  appDescription: siteConfig.appDescription,
  appUrl: siteConfig.appUrl,
  dashboardTitle: siteConfig.dashboardTitle,
  defaultRole: siteConfig.defaultRole,
  allowPublicRegistration: siteConfig.allowPublicRegistration,
  business: {
    type: siteConfig.business.type,
    name: siteConfig.business.name,
    category: siteConfig.business.category,
  },
  branding: {
    logoText: siteConfig.branding.logoText,
    ...(("slogan" in siteConfig.branding &&
      siteConfig.branding.slogan && { slogan: siteConfig.branding.slogan }) ||
      {}),
    accentColor: businessPresets[resolveBusinessPresetKey(siteConfig.business.type)]
      .branding.accentColor,
    logoImageUrl: null,
    logoSize: DEFAULT_LOGO_SIZE,
  },
  enabledModules: null,
});

export const activeBusinessType = fileBusinessState.activeBusinessType;
export const activeBusinessPreset = fileBusinessState.activeBusinessPreset;

export function createItemsModule(
  input: ItemsModulePresetInput,
): ItemsModuleConfig {
  const singular = input.singularLabel;
  const singularLower = singular.toLowerCase();
  const pluralLower = input.label.toLowerCase();

  return {
    label: input.label,
    singularLabel: singular,
    description: input.description,
    createLabel: `Nuevo ${singularLower}`,
    editLabel: `Editar ${singularLower}`,
    emptyTitle: `Aún no tienes ${pluralLower}`,
    emptyDescription: `Agrega tu primer ${singularLower} para comenzar.`,
    tableTitle: `Listado de ${pluralLower}`,
    actions: {
      create: `Crear ${singularLower}`,
      update: `Actualizar ${singularLower}`,
      delete: `Eliminar ${singularLower}`,
      edit: "Editar",
    },
    feedback: {
      created: `${singular} creado correctamente.`,
      updated: `${singular} actualizado correctamente.`,
      createHint:
        input.createHint ??
        `Completa el formulario para registrar un nuevo ${singularLower}.`,
      editHint:
        input.editHint ?? `Modifica los datos del ${singularLower}.`,
    },
  };
}

/** Site resuelto desde archivos (síncrono; compatibilidad con imports actuales) */
export const site = {
  ...fileBusinessState.site,
  defaultRole: siteConfig.defaultRole,
};

export const modules = fileBusinessState.modules;

export const moduleFields = fileBusinessState.moduleFields;

export type ItemsModule = (typeof modules)["items"];
export type ItemsModuleField = (typeof moduleFields.items)[number];

export type ResolvedModuleFields = {
  items: readonly ModuleFieldConfig[];
};
