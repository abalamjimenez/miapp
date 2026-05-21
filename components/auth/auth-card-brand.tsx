"use client";

import { BrandLogo } from "@/components/branding/brand-logo";
import { useRuntimeSiteBranding } from "@/components/layout/site-branding-provider";

export function AuthCardBrand() {
  const branding = useRuntimeSiteBranding();

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <BrandLogo
        logoText={branding.logoText}
        appName={branding.appName}
        accentColor={branding.accentColor}
        logoImageUrl={branding.logoImageUrl}
        logoSize={branding.logoSize}
        variant="compact"
        href={null}
      />
      <p className="text-xl font-semibold tracking-tight">{branding.logoText}</p>
      {branding.slogan ? (
        <p className="text-sm text-muted-foreground">{branding.slogan}</p>
      ) : null}
    </div>
  );
}
