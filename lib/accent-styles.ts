import type { CSSProperties } from "react";

import { DEFAULT_ACCENT_COLOR, normalizeHexColor } from "@/lib/accent-color";

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) {
    return null;
  }
  const raw = normalized.slice(1);
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

/** Relativo luminance → texto claro u oscuro sobre el acento. */
export function getContrastTextColor(accentColor: string): "#ffffff" | "#111827" {
  const rgb = hexToRgb(accentColor);
  if (!rgb) {
    return "#ffffff";
  }

  const channels = [rgb.r, rgb.g, rgb.b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const luminance =
    0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];

  return luminance > 0.45 ? "#111827" : "#ffffff";
}

export function withAlpha(accentColor: string, alpha: number): string {
  const rgb = hexToRgb(accentColor);
  if (!rgb) {
    return `rgba(236, 72, 153, ${alpha})`;
  }
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

export function resolveAccentColorValue(accentColor?: string): string {
  return normalizeHexColor(accentColor ?? "") ?? DEFAULT_ACCENT_COLOR;
}

export function getAccentCssVariables(accentColor: string): CSSProperties {
  const accent = resolveAccentColorValue(accentColor);

  return {
    "--site-accent-color": accent,
    "--site-accent-muted": withAlpha(accent, 0.14),
    "--site-accent-hover": withAlpha(accent, 0.08),
    "--site-accent-border": withAlpha(accent, 0.35),
    "--site-accent-foreground": getContrastTextColor(accent),
  } as CSSProperties;
}

export function getAccentButtonStyle(
  accentColor: string,
  variant: "solid" | "outline" | "ghost" = "solid",
): CSSProperties {
  const accent = resolveAccentColorValue(accentColor);

  if (variant === "outline") {
    return {
      backgroundColor: "transparent",
      color: accent,
      borderColor: accent,
      borderWidth: 1,
      borderStyle: "solid",
    };
  }

  if (variant === "ghost") {
    return {
      backgroundColor: "transparent",
      color: accent,
    };
  }

  return {
    backgroundColor: accent,
    color: getContrastTextColor(accent),
  };
}

export function getAccentBadgeStyle(
  accentColor: string,
  variant: "solid" | "soft" = "solid",
): CSSProperties {
  const accent = resolveAccentColorValue(accentColor);

  if (variant === "soft") {
    return {
      backgroundColor: withAlpha(accent, 0.14),
      color: accent,
      borderColor: withAlpha(accent, 0.25),
      borderWidth: 1,
      borderStyle: "solid",
    };
  }

  return {
    backgroundColor: accent,
    color: getContrastTextColor(accent),
  };
}

export function getAccentLinkStyle(accentColor: string): CSSProperties {
  const accent = resolveAccentColorValue(accentColor);
  return { color: accent };
}

export function getAccentMetricCardStyle(accentColor: string): CSSProperties {
  const accent = resolveAccentColorValue(accentColor);
  return {
    borderLeftWidth: 4,
    borderLeftStyle: "solid",
    borderLeftColor: accent,
  };
}
