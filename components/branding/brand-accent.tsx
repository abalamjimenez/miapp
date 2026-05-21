"use client";

import { useRuntimeSiteBranding } from "@/components/layout/site-branding-provider";
import {
  getAccentBadgeStyle,
  getAccentButtonStyle,
  getAccentLinkStyle,
  resolveAccentColorValue,
} from "@/lib/accent-styles";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

export const SITE_ACCENT_CSS_VAR = "--site-accent-color";

export function useAccentColor(): string {
  return useRuntimeSiteBranding().accentColor;
}

function useResolvedAccent(explicit?: string): string {
  const runtime = useAccentColor();
  return resolveAccentColorValue(explicit ?? runtime);
}

type AccentColorProps = {
  /** Color explícito (preview admin). Si se omite, usa runtime branding. */
  accentColor?: string;
  className?: string;
};

export function AccentColorSwatch({
  accentColor,
  className,
}: AccentColorProps) {
  const accent = useResolvedAccent(accentColor);

  return (
    <span
      className={cn(
        "inline-block h-8 w-8 shrink-0 rounded-md border shadow-sm",
        className,
      )}
      style={{ backgroundColor: accent }}
      aria-hidden
    />
  );
}

type AccentBadgeProps = AccentColorProps & {
  children: React.ReactNode;
  variant?: "solid" | "soft";
};

export function AccentBadge({
  accentColor,
  variant = "solid",
  className,
  children,
}: AccentBadgeProps) {
  const accent = useResolvedAccent(accentColor);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        className,
      )}
      style={getAccentBadgeStyle(accent, variant)}
    >
      {children}
    </span>
  );
}

export const BrandAccentBadge = AccentBadge;

type AccentButtonProps = AccentColorProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "solid" | "outline" | "ghost";
  };

const accentButtonBaseClass =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[opacity,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

export function AccentButton({
  accentColor,
  variant = "solid",
  className,
  children,
  style,
  ...props
}: AccentButtonProps) {
  const accent = useResolvedAccent(accentColor);
  const baseStyle = getAccentButtonStyle(accent, variant);

  return (
    <button
      type={props.type ?? "button"}
      className={cn(
        accentButtonBaseClass,
        variant === "solid" && "px-4 py-2 shadow hover:opacity-90",
        variant === "outline" &&
          "border px-4 py-2 hover:opacity-90",
        variant === "ghost" && "px-2 py-1 hover:opacity-80",
        className,
      )}
      style={{ ...baseStyle, ...style }}
      {...props}
    >
      {children}
    </button>
  );
}

export const BrandAccentButton = AccentButton;

type AccentButtonLinkProps = AccentColorProps &
  Omit<ComponentProps<typeof Link>, "style"> & {
    variant?: "solid" | "outline" | "ghost";
  };

export function AccentButtonLink({
  accentColor,
  variant = "solid",
  className,
  children,
  ...props
}: AccentButtonLinkProps) {
  const accent = useResolvedAccent(accentColor);
  const baseStyle = getAccentButtonStyle(accent, variant);

  return (
    <Link
      className={cn(
        accentButtonBaseClass,
        variant === "solid" && "px-4 py-2 shadow hover:opacity-90",
        variant === "outline" && "border px-4 py-2 hover:opacity-90",
        variant === "ghost" && "px-2 py-1",
        className,
      )}
      style={baseStyle}
      {...props}
    >
      {children}
    </Link>
  );
}

type AccentLinkProps = AccentColorProps &
  Omit<ComponentProps<typeof Link>, "style"> & {
    variant?: "default" | "muted";
  };

export function AccentLink({
  accentColor,
  variant = "default",
  className,
  children,
  ...props
}: AccentLinkProps) {
  const accent = useResolvedAccent(accentColor);

  return (
    <Link
      className={cn(
        "font-medium underline-offset-4 hover:underline transition-opacity hover:opacity-90",
        variant === "muted" && "text-sm",
        className,
      )}
      style={getAccentLinkStyle(accent)}
      {...props}
    >
      {children}
    </Link>
  );
}

type AccentNavLinkProps = Omit<ComponentProps<typeof Link>, "style"> & {
  accentColor?: string;
};

export function AccentNavLink({
  accentColor,
  className,
  href,
  children,
  ...props
}: AccentNavLinkProps) {
  const pathname = usePathname();
  const accent = useResolvedAccent(accentColor);
  const hrefString =
    typeof href === "string" ? href : (href.pathname ?? String(href));
  const isActive =
    pathname === hrefString ||
    (hrefString !== "/" && pathname.startsWith(`${hrefString}/`));

  return (
    <Link
      href={href}
      data-active={isActive ? "true" : "false"}
      className={cn(
        "accent-nav-link rounded-md px-3 py-2 text-sm font-medium",
        className,
      )}
      style={
        isActive
          ? {
              backgroundColor: `var(--site-accent-muted)`,
              color: accent,
              fontWeight: 600,
            }
          : undefined
      }
      aria-current={isActive ? "page" : undefined}
      {...props}
    >
      {children}
    </Link>
  );
}
