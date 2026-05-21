"use client";

import { BrandLogo } from "@/components/branding/brand-logo";
import type { BrandLogoSize } from "@/lib/brand-logo";
import { AccentNavLink } from "@/components/branding/brand-accent";
import { LogoutButton } from "@/components/auth/logout-button";
import type { RuntimeNavItem } from "@/types/runtime-business";

type AppSidebarNavProps = {
  logoText: string;
  appName: string;
  accentColor: string;
  logoImageUrl?: string | null;
  logoSize: BrandLogoSize;
  privateNavItems: RuntimeNavItem[];
  adminNavItems: RuntimeNavItem[];
  showAdmin: boolean;
};

export function AppSidebarNav({
  logoText,
  appName,
  accentColor,
  logoImageUrl,
  logoSize,
  privateNavItems,
  adminNavItems,
  showAdmin,
}: AppSidebarNavProps) {
  return (
    <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r border-border bg-muted/30">
      <div className="flex flex-col gap-1 p-4 md:min-h-screen">
        <div className="px-1 py-2 mb-1">
          <BrandLogo
            logoText={logoText}
            appName={appName}
            accentColor={accentColor}
            logoImageUrl={logoImageUrl}
            logoSize={logoSize}
            variant="full"
            href={null}
          />
        </div>
        <nav className="flex flex-col gap-1">
          {privateNavItems.map((item) => (
            <AccentNavLink key={item.href} href={item.href}>
              {item.label}
            </AccentNavLink>
          ))}
          {showAdmin
            ? adminNavItems.map((item) => (
                <AccentNavLink key={item.href} href={item.href}>
                  {item.label}
                </AccentNavLink>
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
