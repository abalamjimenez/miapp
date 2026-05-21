import { LogoutButton } from "@/components/auth/logout-button";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { isAdmin } from "@/types/roles";
import Link from "next/link";

export async function AppSidebarBranding() {
  const [profile, branding, runtime] = await Promise.all([
    getCurrentProfile(),
    getRuntimeSiteBranding(),
    getRuntimeBusinessState(),
  ]);
  const showAdmin = profile && isAdmin(profile.role);

  return (
    <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r border-border bg-muted/30">
      <div className="flex flex-col gap-1 p-4 md:min-h-screen">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {branding.logoText}
        </p>
        <nav className="flex flex-col gap-1">
          {runtime.privateNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              {item.label}
            </Link>
          ))}
          {showAdmin
            ? runtime.adminNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                >
                  {item.label}
                </Link>
              ))
            : null}
        </nav>
        <div className="mt-auto pt-4 px-3">
          <LogoutButton />
        </div>
      </div>
    </aside>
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
