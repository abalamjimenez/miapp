"use client";

import { BrandLogo } from "@/components/branding/brand-logo";
import type { RuntimeSiteBranding } from "@/types/runtime-site";

type HomeHeroBrandProps = {
  branding: RuntimeSiteBranding;
};

export function HomeHeroBrand({ branding }: HomeHeroBrandProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <BrandLogo
        logoText={branding.logoText}
        appName={branding.appName}
        accentColor={branding.accentColor}
        logoImageUrl={branding.logoImageUrl}
        size="lg"
        variant="full"
        href={null}
        className="flex-col sm:flex-row"
        labelClassName="text-3xl sm:text-4xl font-bold"
      />
      <p className="text-lg text-muted-foreground sm:text-xl max-w-xl">
        {branding.appDescription}
      </p>
      {branding.slogan ? (
        <p className="text-base text-muted-foreground/90">{branding.slogan}</p>
      ) : null}
    </div>
  );
}
