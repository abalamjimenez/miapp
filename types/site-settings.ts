import type { BrandLogoSize } from "@/lib/brand-logo";
import type { UserRole } from "@/types/roles";

export type SiteSettings = {
  id: string;
  singleton_key: number;
  app_name: string | null;
  app_short_name: string | null;
  app_description: string | null;
  app_url: string | null;
  business_type: string | null;
  business_name: string | null;
  business_category: string | null;
  logo_text: string | null;
  slogan: string | null;
  accent_color: string | null;
  logo_image_url: string | null;
  logo_size: string | null;
  allow_public_registration: boolean | null;
  enabled_modules: string[] | null;
  created_at: string;
  updated_at: string;
};

export type SiteSettingsInsert = {
  singleton_key?: number;
  app_name?: string | null;
  app_short_name?: string | null;
  app_description?: string | null;
  app_url?: string | null;
  business_type?: string | null;
  business_name?: string | null;
  business_category?: string | null;
  logo_text?: string | null;
  slogan?: string | null;
  accent_color?: string | null;
  logo_image_url?: string | null;
  logo_size?: string | null;
  allow_public_registration?: boolean | null;
  enabled_modules?: string[] | null;
};

export type SiteSettingsUpdate = SiteSettingsInsert;

export type SiteConfigSource = "file" | "database";

/** Configuración de sitio lista para presets y UI (archivo + overrides DB) */
export type ResolvedSiteConfig = {
  appName: string;
  appShortName: string;
  appDescription: string;
  appUrl: string;
  dashboardTitle: string;
  defaultRole: UserRole;
  allowPublicRegistration: boolean;
  business: {
    type: string;
    name: string;
    category: string;
  };
  branding: {
    logoText: string;
    slogan?: string;
    accentColor: string;
    logoImageUrl?: string | null;
    logoSize: BrandLogoSize;
  };
  /** NULL = usar defaults del preset; array = selección explícita en DB. */
  enabledModules: string[] | null;
};

export type ResolvedSiteConfigResult = {
  config: ResolvedSiteConfig;
  source: SiteConfigSource;
  databaseRow: SiteSettings | null;
  /** Campos cuyo valor final proviene de una columna no nula en DB */
  databaseOverrides: (keyof SiteSettings)[];
};
