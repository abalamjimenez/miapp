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
  "enabled_modules",
] as const;

function arraysEqual(
  a: string[] | null | undefined,
  b: string[] | null | undefined,
): boolean {
  const left = a ?? null;
  const right = b ?? null;
  if (left === null && right === null) {
    return true;
  }
  if (left === null || right === null) {
    return false;
  }
  if (left.length !== right.length) {
    return false;
  }
  const sortedLeft = [...left].sort();
  const sortedRight = [...right].sort();
  return sortedLeft.every((value, index) => value === sortedRight[index]);
}

export function getSettingsChangedFields(
  existing: SiteSettings,
  next: Record<string, unknown>,
): string[] {
  const changed: string[] = [];

  for (const key of TRACKED_SETTINGS_KEYS) {
    const prev = existing[key as keyof SiteSettings];
    const updated = next[key];
    if (key === "enabled_modules") {
      if (
        !arraysEqual(
          prev as string[] | null | undefined,
          updated as string[] | null | undefined,
        )
      ) {
        changed.push(key);
      }
      continue;
    }
    if (prev !== updated) {
      changed.push(key);
    }
  }

  return changed;
}
