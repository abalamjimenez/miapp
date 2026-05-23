import { isValidHexColor, normalizeHexColor } from "@/lib/accent-color";
import { resolveLogoSize } from "@/lib/brand-logo";
import {
  normalizeEnabledModules,
} from "@/lib/modules/module-runtime";
import { BUSINESS_TYPES, type BusinessType } from "@/types/business";
import type { AppModuleKey } from "@/types/app-module";
import type { SiteSettingsInsert } from "@/types/site-settings";

export type SiteSettingsFormPayload = {
  app_name: string;
  app_short_name: string | null;
  app_description: string | null;
  app_url: string | null;
  business_type: BusinessType;
  business_name: string | null;
  business_category: string | null;
  logo_text: string | null;
  slogan: string | null;
  accent_color: string | null;
  logo_image_url: string | null;
  logo_size: string | null;
  allow_public_registration: boolean;
  enabled_modules: AppModuleKey[];
};

function parseBooleanFormValue(
  value: FormDataEntryValue | null,
): boolean {
  if (value === null) {
    return false;
  }
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  return raw === "1" || raw === "true" || raw === "on" || raw === "yes";
}

function parseOptionalString(value: FormDataEntryValue | null): string | null {
  if (value === null) {
    return null;
  }
  const raw = typeof value === "string" ? value.trim() : "";
  return raw || null;
}

function parseRequiredString(
  value: FormDataEntryValue | null,
  fieldLabel: string,
): { ok: true; value: string } | { ok: false; error: string } {
  const raw = typeof value === "string" ? value.trim() : "";

  if (!raw) {
    return { ok: false, error: `${fieldLabel} es obligatorio.` };
  }

  return { ok: true, value: raw };
}

function parseBusinessType(
  value: FormDataEntryValue | null,
): { ok: true; value: BusinessType } | { ok: false; error: string } {
  const raw = typeof value === "string" ? value.trim() : "";

  if (!raw) {
    return { ok: false, error: "El tipo de negocio es obligatorio." };
  }

  if (!(BUSINESS_TYPES as readonly string[]).includes(raw)) {
    return { ok: false, error: "El tipo de negocio no es válido." };
  }

  return { ok: true, value: raw as BusinessType };
}

function parseOptionalUrl(
  value: FormDataEntryValue | null,
): { ok: true; value: string | null } | { ok: false; error: string } {
  const raw = parseOptionalString(value);

  if (!raw) {
    return { ok: true, value: null };
  }

  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return {
        ok: false,
        error: "La URL debe comenzar con http:// o https://",
      };
    }
    return { ok: true, value: raw };
  } catch {
    return { ok: false, error: "La URL no es válida." };
  }
}

function parseEnabledModulesForm(formData: FormData): string[] {
  return formData
    .getAll("enabled_modules")
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter((value) => value.length > 0);
}

export function parseSiteSettingsForm(
  formData: FormData,
):
  | { ok: true; data: SiteSettingsFormPayload }
  | { ok: false; error: string } {
  const appName = parseRequiredString(formData.get("app_name"), "El nombre de la app");
  if (!appName.ok) {
    return appName;
  }

  const businessType = parseBusinessType(formData.get("business_type"));
  if (!businessType.ok) {
    return businessType;
  }

  const appUrl = parseOptionalUrl(formData.get("app_url"));
  if (!appUrl.ok) {
    return appUrl;
  }

  const logoImageUrl = parseOptionalUrl(formData.get("logo_image_url"));
  if (!logoImageUrl.ok) {
    return { ok: false, error: "La URL del logo no es válida (usa http:// o https://)." };
  }

  const accentRaw = parseOptionalString(formData.get("accent_color"));
  if (accentRaw && !isValidHexColor(accentRaw)) {
    return {
      ok: false,
      error: "El color de acento debe ser un valor HEX válido (ej. #ec4899).",
    };
  }

  const logoSize = resolveLogoSize(parseOptionalString(formData.get("logo_size")));
  const allowPublicRegistration = parseBooleanFormValue(
    formData.get("allow_public_registration"),
  );

  const enabledModules = normalizeEnabledModules(
    parseEnabledModulesForm(formData),
    businessType.value,
  );

  return {
    ok: true,
    data: {
      app_name: appName.value,
      app_short_name: parseOptionalString(formData.get("app_short_name")),
      app_description: parseOptionalString(formData.get("app_description")),
      app_url: appUrl.value,
      business_type: businessType.value,
      business_name: parseOptionalString(formData.get("business_name")),
      business_category: parseOptionalString(formData.get("business_category")),
      logo_text: parseOptionalString(formData.get("logo_text")),
      slogan: parseOptionalString(formData.get("slogan")),
      accent_color: accentRaw ? normalizeHexColor(accentRaw) : null,
      logo_image_url: logoImageUrl.value,
      logo_size: logoSize,
      allow_public_registration: allowPublicRegistration,
      enabled_modules: enabledModules,
    },
  };
}

export function formPayloadToRow(
  data: SiteSettingsFormPayload,
): SiteSettingsInsert {
  return {
    app_name: data.app_name,
    app_short_name: data.app_short_name,
    app_description: data.app_description,
    app_url: data.app_url,
    business_type: data.business_type,
    business_name: data.business_name,
    business_category: data.business_category,
    logo_text: data.logo_text,
    slogan: data.slogan,
    accent_color: data.accent_color,
    logo_image_url: data.logo_image_url,
    logo_size: data.logo_size,
    allow_public_registration: data.allow_public_registration,
    enabled_modules: data.enabled_modules,
  };
}
