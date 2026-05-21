import { SiteBrandingProvider } from "@/components/layout/site-branding-provider";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { site } from "@/lib/site";
import type { RuntimeSiteBranding } from "@/types/runtime-site";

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

type RuntimeBrandingShellProps = {
  children: React.ReactNode;
};

export async function RuntimeBrandingShell({ children }: RuntimeBrandingShellProps) {
  const branding = await getRuntimeSiteBranding();

  return (
    <SiteBrandingProvider value={branding}>{children}</SiteBrandingProvider>
  );
}

export function RuntimeBrandingShellFallback({
  children,
}: RuntimeBrandingShellProps) {
  return (
    <SiteBrandingProvider value={syncFallbackBranding()}>
      {children}
    </SiteBrandingProvider>
  );
}
