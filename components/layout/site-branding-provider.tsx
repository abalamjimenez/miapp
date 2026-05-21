"use client";

import { DEFAULT_LOGO_SIZE } from "@/lib/brand-logo";
import { getPresetAccentColor } from "@/lib/accent-color";
import { getAccentCssVariables } from "@/lib/accent-styles";
import { site } from "@/lib/site";
import type { RuntimeSiteBranding } from "@/types/runtime-site";
import { createContext, useContext } from "react";

const SiteBrandingContext = createContext<RuntimeSiteBranding | null>(null);

function syncFallbackBranding(): RuntimeSiteBranding {
  return {
    appName: site.appName,
    appShortName: site.appShortName,
    appDescription: site.appDescription,
    appUrl: site.appUrl,
    dashboardTitle: site.dashboardTitle,
    logoText: site.branding.logoText,
    slogan: site.branding.slogan ?? "",
    accentColor: getPresetAccentColor(site.business.type),
    logoImageUrl: null,
    logoSize: DEFAULT_LOGO_SIZE,
  };
}

type SiteBrandingProviderProps = {
  value: RuntimeSiteBranding;
  children: React.ReactNode;
};

export function SiteBrandingProvider({
  value,
  children,
}: SiteBrandingProviderProps) {
  return (
    <SiteBrandingContext.Provider value={value}>
      <div style={getAccentCssVariables(value.accentColor)}>{children}</div>
    </SiteBrandingContext.Provider>
  );
}

/** Branding resuelto en runtime (DB) o fallback síncrono de archivos */
export function useRuntimeSiteBranding(): RuntimeSiteBranding {
  const context = useContext(SiteBrandingContext);
  return context ?? syncFallbackBranding();
}
