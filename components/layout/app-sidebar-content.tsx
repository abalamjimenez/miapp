"use client";

import { BrandLogo } from "@/components/branding/brand-logo";
import { AccentNavLink } from "@/components/branding/brand-accent";
import { LogoutButton } from "@/components/auth/logout-button";
import type { BrandLogoSize } from "@/lib/brand-logo";
import { cn } from "@/lib/utils";
import type { RuntimeNavItem } from "@/types/runtime-business";

export type AppSidebarContentProps = {
  logoText: string;
  appName: string;
  accentColor: string;
  logoImageUrl?: string | null;
  logoSize: BrandLogoSize;
  privateNavItems: RuntimeNavItem[];
  adminNavItems: RuntimeNavItem[];
  showAdmin: boolean;
  showLogo?: boolean;
  onNavClick?: () => void;
  className?: string;
};

export function AppSidebarContent({
  logoText,
  appName,
  accentColor,
  logoImageUrl,
  logoSize,
  privateNavItems,
  adminNavItems,
  showAdmin,
  showLogo = true,
  onNavClick,
  className,
}: AppSidebarContentProps) {
  const navLinkProps = onNavClick ? { onClick: onNavClick } : undefined;

  return (
    <div className={cn("flex flex-col gap-1 p-4 md:min-h-screen", className)}>
      {showLogo ? (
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
      ) : null}
      <nav className="flex flex-col gap-1">
        {privateNavItems.map((item) => (
          <AccentNavLink
            key={item.href}
            href={item.href}
            accentColor={accentColor}
            {...navLinkProps}
          >
            {item.label}
          </AccentNavLink>
        ))}
        {showAdmin
          ? adminNavItems.map((item) => (
              <AccentNavLink
                key={item.href}
                href={item.href}
                accentColor={accentColor}
                {...navLinkProps}
              >
                {item.label}
              </AccentNavLink>
            ))
          : null}
      </nav>
      <div className="mt-auto pt-4 px-3">
        <LogoutButton />
      </div>
    </div>
  );
}
