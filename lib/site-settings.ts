import "server-only";

import { resolveAccentColor } from "@/lib/accent-color";
import { DEFAULT_LOGO_SIZE, normalizeLogoImageUrl, resolveLogoSize } from "@/lib/brand-logo";
import { buildResolvedBusinessState } from "@/lib/business-config";
import { siteConfig } from "@/lib/site-config";
import { createClient } from "@/lib/supabase/server";
import type {
  ResolvedSiteConfig,
  ResolvedSiteConfigResult,
  SiteSettings,
} from "@/types/site-settings";
import { cache } from "react";

export type { ResolvedSiteConfig, ResolvedSiteConfigResult } from "@/types/site-settings";

const DB_OVERRIDE_KEYS: (keyof SiteSettings)[] = [
  "app_name",
  "app_short_name",
  "app_description",
  "app_url",
  "business_type",
  "business_name",
  "business_category",
  "logo_text",
  "slogan",
  "accent_color",
  "logo_image_url",
  "logo_size",
];

function getDatabaseOverrides(row: SiteSettings): (keyof SiteSettings)[] {
  const keys = DB_OVERRIDE_KEYS.filter(
    (key) => row[key] != null && row[key] !== "",
  );
  if (row.allow_public_registration !== null) {
    keys.push("allow_public_registration");
  }
  if (row.enabled_modules !== null) {
    keys.push("enabled_modules");
  }
  return keys;
}

function fileConfigToResolved(): ResolvedSiteConfig {
  const branding = siteConfig.branding as {
    logoText: string;
    slogan?: string;
  };
  const businessType = siteConfig.business.type;

  return {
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
      logoText: branding.logoText,
      ...(branding.slogan ? { slogan: branding.slogan } : {}),
      accentColor: resolveAccentColor({
        businessType,
      }),
      logoImageUrl: null,
      logoSize: DEFAULT_LOGO_SIZE,
    },
    enabledModules: null,
  };
}

function mergeWithDatabaseRow(row: SiteSettings): ResolvedSiteConfig {
  const file = fileConfigToResolved();
  const businessType = row.business_type ?? file.business.type;

  return {
    appName: row.app_name ?? file.appName,
    appShortName: row.app_short_name ?? file.appShortName,
    appDescription: row.app_description ?? file.appDescription,
    appUrl: row.app_url ?? file.appUrl,
    dashboardTitle: file.dashboardTitle,
    defaultRole: file.defaultRole,
    allowPublicRegistration:
      row.allow_public_registration ?? file.allowPublicRegistration,
    business: {
      type: row.business_type ?? file.business.type,
      name: row.business_name ?? file.business.name,
      category: row.business_category ?? file.business.category,
    },
    branding: {
      logoText: row.logo_text ?? file.branding.logoText,
      ...(row.slogan != null && row.slogan !== ""
        ? { slogan: row.slogan }
        : file.branding.slogan
          ? { slogan: file.branding.slogan }
          : {}),
      accentColor: resolveAccentColor({
        explicit: row.accent_color,
        businessType,
      }),
      logoImageUrl: normalizeLogoImageUrl(row.logo_image_url),
      logoSize: resolveLogoSize(row.logo_size ?? file.branding.logoSize),
    },
    enabledModules: row.enabled_modules ?? null,
  };
}

/**
 * Lee la fila activa de `public.site_settings` (máximo una por instancia).
 * Devuelve `null` si no hay fila o si la tabla aún no existe.
 */
export const getSiteSettings = cache(async (): Promise<SiteSettings | null> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    if (error.code === "42P01" || error.message.includes("site_settings")) {
      return null;
    }
    console.warn("[getSiteSettings]", error.message);
    return null;
  }

  return data as SiteSettings | null;
});

/**
 * Resuelve configuración híbrida: DB (si hay fila) + fallback a `lib/site-config.ts` + presets.
 */
export const getResolvedSiteConfig = cache(
  async (): Promise<ResolvedSiteConfigResult> => {
  const databaseRow = await getSiteSettings();

  if (!databaseRow) {
    return {
      config: fileConfigToResolved(),
      source: "file",
      databaseRow: null,
      databaseOverrides: [],
    };
  }

  return {
    config: mergeWithDatabaseRow(databaseRow),
    source: "database",
    databaseRow,
    databaseOverrides: getDatabaseOverrides(databaseRow),
  };
  },
);

/**
 * Estado de negocio (site, modules, fields) a partir de config resuelta.
 * Usar en server components; la app sigue usando exports síncronos de `business-config`.
 */
export function getResolvedBusinessState(config: ResolvedSiteConfig) {
  return buildResolvedBusinessState(config);
}
