/**
 * Logo textual (Fase 8C.1). Fase 8C.2 añadirá `logoImageUrl` con fallback:
 * imagen → inicial → texto.
 */

/** Primera letra significativa de logoText o appName. */
export function getBrandInitial(logoText?: string, appName?: string): string {
  const source = (logoText?.trim() || appName?.trim() || "").trim();
  if (!source) {
    return "?";
  }

  const firstWord =
    source.split(/\s+/).find((word) => word.length > 0) ?? source;
  const letter = firstWord.charAt(0);

  return letter ? letter.toUpperCase() : "?";
}

export const BRAND_LOGO_SIZES = {
  sm: { box: 32, initial: "text-sm", label: "text-sm" },
  md: { box: 40, initial: "text-base", label: "text-sm" },
  lg: { box: 56, initial: "text-xl", label: "text-lg" },
  xl: { box: 72, initial: "text-2xl", label: "text-xl" },
} as const;

export const LOGO_SIZE_VALUES = ["sm", "md", "lg", "xl"] as const;

export type BrandLogoSize = keyof typeof BRAND_LOGO_SIZES;

export const DEFAULT_LOGO_SIZE: BrandLogoSize = "md";

export const LOGO_SIZE_LABELS: Record<BrandLogoSize, string> = {
  sm: "Pequeño",
  md: "Mediano",
  lg: "Grande",
  xl: "Extra grande",
};

/** DB / formulario → tamaño válido (Fase 8C.3). */
export function resolveLogoSize(value?: string | null): BrandLogoSize {
  if (
    value &&
    LOGO_SIZE_VALUES.includes(value as (typeof LOGO_SIZE_VALUES)[number])
  ) {
    return value as BrandLogoSize;
  }
  return DEFAULT_LOGO_SIZE;
}

/** Valida y normaliza URL de logo (solo http/https). */
export function normalizeLogoImageUrl(value?: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
}
