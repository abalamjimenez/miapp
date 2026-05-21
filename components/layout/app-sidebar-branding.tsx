import { AppSidebarNav } from "@/components/layout/app-sidebar-nav";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { isAdmin } from "@/types/roles";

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

export function AppSidebarFallback() {
  return (
    <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r border-border bg-muted/30 animate-pulse">
      <div className="p-4 md:min-h-screen">
        <div className="h-4 w-24 rounded bg-muted mb-4" />
        <div className="space-y-2">
          <div className="h-8 rounded bg-muted" />
          <div className="h-8 rounded bg-muted" />
          <div className="h-8 rounded bg-muted" />
        </div>
      </div>
    </aside>
  );
}
