import type { BrandLogoSize } from "@/lib/brand-logo";

/** Snapshot serializable de branding/config para Server y Client Components */
export type RuntimeSiteBranding = {
  appName: string;
  appShortName: string;
  appDescription: string;
  appUrl: string;
  dashboardTitle: string;
  logoText: string;
  slogan: string;
  accentColor: string;
  /** Fase 8C.2: URL de imagen en Storage; si existe, BrandLogo la usa en lugar de la inicial */
  logoImageUrl?: string | null;
  logoSize: BrandLogoSize;
};
