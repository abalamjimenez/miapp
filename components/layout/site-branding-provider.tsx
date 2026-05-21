"use client";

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
      {children}
    </SiteBrandingContext.Provider>
  );
}

/** Branding resuelto en runtime (DB) o fallback síncrono de archivos */
export function useRuntimeSiteBranding(): RuntimeSiteBranding {
  const context = useContext(SiteBrandingContext);
  return context ?? syncFallbackBranding();
}
