import {
  businessPresets,
  DEFAULT_BUSINESS_TYPE,
  isBusinessPresetKey,
} from "@/lib/business-presets";

export const DEFAULT_ACCENT_COLOR = "#ec4899";

const HEX_6 = /^#([0-9A-Fa-f]{6})$/;
const HEX_3 = /^#([0-9A-Fa-f]{3})$/;

/** Normaliza a #rrggbb en minúsculas; devuelve null si no es HEX válido. */
export function normalizeHexColor(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;

  const match6 = withHash.match(HEX_6);
  if (match6) {
    return `#${match6[1].toLowerCase()}`;
  }

  const match3 = withHash.match(HEX_3);
  if (match3) {
    const [r, g, b] = match3[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }

  return null;
}

export function isValidHexColor(value: string): boolean {
  return normalizeHexColor(value) !== null;
}

export function getPresetAccentColor(businessType: string): string {
  const key = isBusinessPresetKey(businessType)
    ? businessType
    : DEFAULT_BUSINESS_TYPE;
  return businessPresets[key].branding.accentColor;
}

/**
 * Resolución: valor explícito (DB/draft) → preset por business.type → default.
 */
export function resolveAccentColor(params: {
  explicit?: string | null;
  businessType: string;
}): string {
  if (params.explicit) {
    const normalized = normalizeHexColor(params.explicit);
    if (normalized) {
      return normalized;
    }
  }

  return getPresetAccentColor(params.businessType);
}
