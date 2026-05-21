import "server-only";

import {
  getResolvedBusinessState,
  getResolvedSiteConfig,
} from "@/lib/site-settings";
import type { RuntimeSiteBranding } from "@/types/runtime-site";
import { cache } from "react";

/**
 * Configuración resuelta en runtime (DB + archivos + preset).
 * Deduplicada por request con `cache()` (metadata, layout, páginas).
 */
export const getRuntimeSiteBranding = cache(
  async (): Promise<RuntimeSiteBranding> => {
    const resolved = await getResolvedSiteConfig();
    const { site } = getResolvedBusinessState(resolved.config);

    return {
      appName: site.appName,
      appShortName: site.appShortName,
      appDescription: site.appDescription,
      appUrl: site.appUrl,
      dashboardTitle: site.dashboardTitle,
      logoText: site.branding.logoText,
      slogan: site.branding.slogan ?? "",
      accentColor: site.branding.accentColor,
      logoImageUrl: site.branding.logoImageUrl ?? null,
      logoSize: site.branding.logoSize,
    };
  },
);
