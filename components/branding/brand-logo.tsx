"use client";

import { useRuntimeSiteBranding } from "@/components/layout/site-branding-provider";
import {
  BRAND_LOGO_SIZES,
  getBrandInitial,
  normalizeLogoImageUrl,
  type BrandLogoSize,
} from "@/lib/brand-logo";
import {
  getAccentBadgeStyle,
  resolveAccentColorValue,
} from "@/lib/accent-styles";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useEffect, useState } from "react";

export type BrandLogoVariant = "compact" | "full";
export type BrandLogoShape = "circle" | "rounded";

export type BrandLogoProps = {
  logoText?: string;
  appName?: string;
  accentColor?: string;
  logoImageUrl?: string | null;
  size?: BrandLogoSize;
  variant?: BrandLogoVariant;
  shape?: BrandLogoShape;
  showText?: boolean;
  href?: string | null;
  className?: string;
  labelClassName?: string;
};

function useBrandLogoResolved(props: BrandLogoProps) {
  const runtime = useRuntimeSiteBranding();
  const explicitUrl =
    props.logoImageUrl !== undefined
      ? props.logoImageUrl
      : runtime.logoImageUrl;

  return {
    logoText: props.logoText ?? runtime.logoText,
    appName: props.appName ?? runtime.appName,
    accentColor: resolveAccentColorValue(
      props.accentColor ?? runtime.accentColor,
    ),
    logoImageUrl: normalizeLogoImageUrl(explicitUrl),
  };
}

function BrandLogoAvatar({
  initial,
  accentColor,
  size,
  shape,
  logoImageUrl,
}: {
  initial: string;
  accentColor: string;
  size: BrandLogoSize;
  shape: BrandLogoShape;
  logoImageUrl: string | null;
}) {
  const { box, initial: initialClass } = BRAND_LOGO_SIZES[size];
  const radius = shape === "circle" ? "rounded-full" : "rounded-xl";
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [logoImageUrl]);

  const showImage = Boolean(logoImageUrl) && !imageFailed;

  if (showImage && logoImageUrl) {
    return (
      <img
        src={logoImageUrl}
        alt=""
        width={box}
        height={box}
        className={cn("shrink-0 object-cover", radius)}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold select-none",
        radius,
        initialClass,
      )}
      style={{
        width: box,
        height: box,
        ...getAccentBadgeStyle(accentColor, "solid"),
      }}
      aria-hidden
    >
      {initial}
    </span>
  );
}

export function BrandLogo({
  logoText: logoTextProp,
  appName: appNameProp,
  accentColor: accentColorProp,
  logoImageUrl: logoImageUrlProp,
  size = "md",
  variant = "full",
  shape = "circle",
  showText,
  href,
  className,
  labelClassName,
}: BrandLogoProps) {
  const resolved = useBrandLogoResolved({
    logoText: logoTextProp,
    appName: appNameProp,
    accentColor: accentColorProp,
    logoImageUrl: logoImageUrlProp,
  });

  const initial = getBrandInitial(resolved.logoText, resolved.appName);
  const displayText = resolved.logoText || resolved.appName;
  const showLabel = showText ?? variant === "full";
  const { label: labelSize } = BRAND_LOGO_SIZES[size];

  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 min-w-0",
        variant === "full" && "max-w-full",
        className,
      )}
    >
      <BrandLogoAvatar
        initial={initial}
        accentColor={resolved.accentColor}
        size={size}
        shape={shape}
        logoImageUrl={resolved.logoImageUrl}
      />
      {showLabel && displayText ? (
        <span
          className={cn(
            "font-semibold tracking-tight truncate",
            labelSize,
            labelClassName,
          )}
        >
          {displayText}
        </span>
      ) : null}
    </span>
  );

  if (href === null) {
    return content;
  }

  const linkHref = href ?? undefined;

  if (linkHref) {
    return (
      <Link
        href={linkHref}
        className="inline-flex min-w-0 hover:opacity-90 transition-opacity"
        aria-label={displayText || "Inicio"}
      >
        {content}
      </Link>
    );
  }

  return content;
}

/** Logo + enlace al inicio (header público). */
export function BrandLogoHomeLink({
  className,
  size = "md",
  variant = "full",
  ...props
}: Omit<BrandLogoProps, "href">) {
  return (
    <BrandLogo
      href={ROUTES.HOME}
      size={size}
      variant={variant}
      className={className}
      {...props}
    />
  );
}
