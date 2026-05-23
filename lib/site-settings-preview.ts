import { resolveAccentColor } from "@/lib/accent-color";
import { normalizeLogoImageUrl, resolveLogoSize } from "@/lib/brand-logo";
import { buildResolvedBusinessState } from "@/lib/business-config";
import { getEnabledModuleDisplayLabels } from "@/lib/modules/module-labels";
import { resolveEnabledModules } from "@/lib/modules/module-runtime";
import { siteConfig } from "@/lib/site-config";
import type { ItemsModuleConfig } from "@/types/business";
import type { AppModuleKey } from "@/types/app-module";
import type { ModuleFieldConfig } from "@/types/module-field";
import type { ResolvedSiteConfig } from "@/types/site-settings";

/** Valores del formulario para preview local (sin Supabase) */
export type SiteSettingsDraft = {
  app_name: string;
  app_short_name: string;
  app_description: string;
  app_url: string;
  business_type: string;
  business_name: string;
  business_category: string;
  logo_text: string;
  slogan: string;
  accent_color: string;
  logo_image_url: string;
  logo_size: string;
  allow_public_registration: boolean;
  enabled_modules: AppModuleKey[];
};

export type SiteSettingsPreviewState = {
  activeBusinessType: string;
  config: ResolvedSiteConfig;
  itemsModule: ItemsModuleConfig;
  moduleFields: ModuleFieldConfig[];
  sidebarLabel: string;
  dashboardSummary: string;
  resolvedEnabledModules: AppModuleKey[];
  activeModuleLabels: string[];
};

export function draftFromResolvedConfig(
  config: ResolvedSiteConfig,
): SiteSettingsDraft {
  const businessType = config.business.type;

  return {
    app_name: config.appName,
    app_short_name: config.appShortName,
    app_description: config.appDescription,
    app_url: config.appUrl,
    business_type: businessType,
    business_name: config.business.name,
    business_category: config.business.category,
    logo_text: config.branding.logoText,
    slogan: config.branding.slogan ?? "",
    accent_color: config.branding.accentColor,
    logo_image_url: config.branding.logoImageUrl ?? "",
    logo_size: config.branding.logoSize,
    allow_public_registration: config.allowPublicRegistration,
    enabled_modules: resolveEnabledModules(businessType, config.enabledModules),
  };
}

/**
 * Simula el merge post-guardado: vacío en formulario → fallback a site-config
 * (equivalente a null en DB).
 */
export function buildPreviewConfigFromDraft(
  draft: SiteSettingsDraft,
): ResolvedSiteConfig {
  const fileBranding = siteConfig.branding as {
    logoText: string;
    slogan?: string;
  };
  const businessType =
    draft.business_type.trim() || siteConfig.business.type;

  return {
    appName: draft.app_name.trim() || siteConfig.appName,
    appShortName: draft.app_short_name.trim() || siteConfig.appShortName,
    appDescription:
      draft.app_description.trim() || siteConfig.appDescription,
    appUrl: draft.app_url.trim() || siteConfig.appUrl,
    dashboardTitle: siteConfig.dashboardTitle,
    defaultRole: siteConfig.defaultRole,
    allowPublicRegistration: draft.allow_public_registration,
    business: {
      type: draft.business_type.trim() || siteConfig.business.type,
      name: draft.business_name.trim() || siteConfig.business.name,
      category:
        draft.business_category.trim() || siteConfig.business.category,
    },
    branding: {
      logoText: draft.logo_text.trim() || fileBranding.logoText,
      ...(draft.slogan.trim()
        ? { slogan: draft.slogan.trim() }
        : fileBranding.slogan
          ? { slogan: fileBranding.slogan }
          : {}),
      accentColor: resolveAccentColor({
        explicit: draft.accent_color.trim() || null,
        businessType,
      }),
      logoImageUrl: normalizeLogoImageUrl(draft.logo_image_url),
      logoSize: resolveLogoSize(draft.logo_size),
    },
    enabledModules: [...draft.enabled_modules],
  };
}

function buildPreviewModuleState(
  config: ResolvedSiteConfig,
  activeBusinessType: string,
  itemsModule: ItemsModuleConfig,
  moduleFields: readonly ModuleFieldConfig[],
  resolvedEnabledModules: AppModuleKey[],
): SiteSettingsPreviewState {
  const pluralLower = itemsModule.label.toLowerCase();

  return {
    activeBusinessType,
    config,
    itemsModule,
    moduleFields: [...moduleFields] as ModuleFieldConfig[],
    sidebarLabel: itemsModule.label,
    dashboardSummary: `Resumen de ${pluralLower}`,
    resolvedEnabledModules,
    activeModuleLabels: getEnabledModuleDisplayLabels(
      resolvedEnabledModules,
      itemsModule.label,
    ),
  };
}

/** Snapshot «actual» en runtime (desde servidor) para comparar en preview */
export function buildCurrentPreviewState(
  config: ResolvedSiteConfig,
  activeBusinessType: string,
  itemsModule: ItemsModuleConfig,
  moduleFields: readonly ModuleFieldConfig[],
): SiteSettingsPreviewState {
  const resolvedEnabledModules = resolveEnabledModules(
    activeBusinessType,
    config.enabledModules,
  );

  return buildPreviewModuleState(
    config,
    activeBusinessType,
    itemsModule,
    moduleFields,
    resolvedEnabledModules,
  );
}

export function buildPreviewBusinessState(
  draft: SiteSettingsDraft,
): SiteSettingsPreviewState {
  const config = buildPreviewConfigFromDraft(draft);
  const state = buildResolvedBusinessState(config);
  const itemsModule = state.modules.items;
  const resolvedEnabledModules = resolveEnabledModules(
    state.activeBusinessType,
    draft.enabled_modules,
  );

  return buildPreviewModuleState(
    config,
    state.activeBusinessType,
    itemsModule,
    state.moduleFields.items,
    resolvedEnabledModules,
  );
}
