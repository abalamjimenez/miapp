"use client";

import { SiteBrand } from "@/components/layout/site-brand";
import { useRuntimeSiteBranding } from "@/components/layout/site-branding-provider";

export function PublicHeaderBrand() {
  const branding = useRuntimeSiteBranding();
  return <SiteBrand className="font-semibold" logoText={branding.logoText} />;
}
