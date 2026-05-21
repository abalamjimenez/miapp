import { AppSidebarNav } from "@/components/layout/app-sidebar-nav";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { isAdmin } from "@/types/roles";

/** @deprecated Usa `AppPrivateLayout`. Mantenido por compatibilidad. */
export async function AppSidebarBranding() {
  const [profile, branding, runtime] = await Promise.all([
    getCurrentProfile(),
    getRuntimeSiteBranding(),
    getRuntimeBusinessState(),
  ]);
  const showAdmin = profile && isAdmin(profile.role);

  return (
    <AppSidebarNav
      logoText={branding.logoText}
      appName={branding.appName}
      accentColor={branding.accentColor}
      logoImageUrl={branding.logoImageUrl}
      logoSize={branding.logoSize}
      privateNavItems={runtime.privateNavItems}
      adminNavItems={runtime.adminNavItems}
      showAdmin={!!showAdmin}
    />
  );
}

/** @deprecated Usa `AppPrivateLayoutFallback`. */
export { AppPrivateLayoutFallback as AppSidebarFallback } from "@/components/layout/app-private-layout";
