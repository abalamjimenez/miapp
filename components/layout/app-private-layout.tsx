import {
  AppSidebarContent,
  type AppSidebarContentProps,
} from "@/components/layout/app-sidebar-content";
import { MobileAppSidebar } from "@/components/layout/mobile-app-sidebar";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { isAdmin } from "@/types/roles";

async function loadSidebarProps(): Promise<AppSidebarContentProps> {
  const [profile, branding, runtime] = await Promise.all([
    getCurrentProfile(),
    getRuntimeSiteBranding(),
    getRuntimeBusinessState(),
  ]);

  return {
    logoText: branding.logoText,
    appName: branding.appName,
    accentColor: branding.accentColor,
    logoImageUrl: branding.logoImageUrl,
    logoSize: branding.logoSize,
    privateNavItems: runtime.privateNavItems,
    adminNavItems: runtime.adminNavItems,
    showAdmin: !!(profile && isAdmin(profile.role)),
  };
}

export async function AppPrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sidebarProps = await loadSidebarProps();

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="hidden md:flex md:w-56 md:shrink-0 md:flex-col border-r border-border bg-muted/30">
        <AppSidebarContent {...sidebarProps} />
      </aside>
      <div className="flex flex-1 flex-col min-w-0">
        <MobileAppSidebar {...sidebarProps} />
        {children}
      </div>
    </div>
  );
}

export function AppPrivateLayoutFallback({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="hidden md:flex md:w-56 md:shrink-0 border-r border-border bg-muted/30 animate-pulse">
        <div className="p-4 md:min-h-screen w-full">
          <div className="h-4 w-24 rounded bg-muted mb-4" />
          <div className="space-y-2">
            <div className="h-8 rounded bg-muted" />
            <div className="h-8 rounded bg-muted" />
            <div className="h-8 rounded bg-muted" />
          </div>
        </div>
      </aside>
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex md:hidden items-center gap-3 border-b border-border px-4 py-3">
          <div className="h-9 w-9 rounded-md bg-muted animate-pulse" />
          <div className="h-8 flex-1 max-w-[10rem] rounded bg-muted animate-pulse" />
        </header>
        {children}
      </div>
    </div>
  );
}
