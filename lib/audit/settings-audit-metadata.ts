import type { SiteSettings } from "@/types/site-settings";

const TRACKED_SETTINGS_KEYS = [
  "app_name",
  "app_short_name",
  "app_description",
  "app_url",
  "business_type",
  "business_name",
  "business_category",
  "logo_text",
  "slogan",
  "accent_color",
  "logo_image_url",
  "logo_size",
  "allow_public_registration",
] as const;

export function getSettingsChangedFields(
  existing: SiteSettings,
  next: Record<string, unknown>,
): string[] {
  const changed: string[] = [];

  for (const key of TRACKED_SETTINGS_KEYS) {
    const prev = existing[key as keyof SiteSettings];
    const updated = next[key];
    if (prev !== updated) {
      changed.push(key);
    }
  }

  return changed;
}
