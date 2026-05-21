import {
  buildPreviewConfigFromDraft,
  type SiteSettingsDraft,
  type SiteSettingsPreviewState,
} from "@/lib/site-settings-preview";

export type ImportantSettingsImpact =
  | "branding"
  | "navigation"
  | "dashboard"
  | "modules"
  | "forms"
  | "placeholders"
  | "visual_labels";

export type ChangedBrandingField =
  | "app_name"
  | "logo_text"
  | "slogan"
  | "accent_color";

export type ImportantSettingsChanges = {
  hasImportantChanges: boolean;
  businessTypeChanged: boolean;
  brandingChanged: boolean;
  previousBusinessType: string;
  nextBusinessType: string;
  changedBrandingFields: ChangedBrandingField[];
  impacts: ImportantSettingsImpact[];
};

const BUSINESS_TYPE_IMPACTS: ImportantSettingsImpact[] = [
  "navigation",
  "dashboard",
  "modules",
  "forms",
  "placeholders",
  "visual_labels",
];

export const IMPACT_LABELS: Record<ImportantSettingsImpact, string> = {
  branding: "Branding (logo, slogan, nombre visible)",
  navigation: "Menú lateral",
  dashboard: "Dashboard",
  modules: "Módulo principal",
  forms: "Formularios",
  placeholders: "Placeholders",
  visual_labels: "Labels visuales",
};

export const BRANDING_FIELD_LABELS: Record<ChangedBrandingField, string> = {
  app_name: "Nombre de la app",
  logo_text: "Texto del logo",
  slogan: "Slogan",
  accent_color: "Color de acento",
};

/**
 * Compara configuración actual (runtime) vs draft del formulario.
 * Solo para confirmación local — no persiste ni llama a Supabase.
 */
export function detectImportantSettingsChanges(
  current: SiteSettingsPreviewState,
  draft: SiteSettingsDraft,
): ImportantSettingsChanges {
  const previewConfig = buildPreviewConfigFromDraft(draft);
  const previousBusinessType = current.config.business.type;
  const nextBusinessType = previewConfig.business.type;
  const businessTypeChanged = previousBusinessType !== nextBusinessType;

  const changedBrandingFields: ChangedBrandingField[] = [];
  if (current.config.appName !== previewConfig.appName) {
    changedBrandingFields.push("app_name");
  }
  if (current.config.branding.logoText !== previewConfig.branding.logoText) {
    changedBrandingFields.push("logo_text");
  }
  const currentSlogan = current.config.branding.slogan ?? "";
  const nextSlogan = previewConfig.branding.slogan ?? "";
  if (currentSlogan !== nextSlogan) {
    changedBrandingFields.push("slogan");
  }
  if (
    current.config.branding.accentColor !== previewConfig.branding.accentColor
  ) {
    changedBrandingFields.push("accent_color");
  }

  const brandingChanged = changedBrandingFields.length > 0;

  const impacts: ImportantSettingsImpact[] = [];
  if (businessTypeChanged) {
    impacts.push(...BUSINESS_TYPE_IMPACTS);
  }
  if (brandingChanged) {
    impacts.push("branding");
  }

  return {
    hasImportantChanges: businessTypeChanged || brandingChanged,
    businessTypeChanged,
    brandingChanged,
    previousBusinessType,
    nextBusinessType,
    changedBrandingFields,
    impacts: [...new Set(impacts)],
  };
}

export function buildSaveConfirmMessage(
  changes: ImportantSettingsChanges,
): string {
  if (changes.businessTypeChanged) {
    return `Estás a punto de cambiar el tipo de negocio de ${changes.previousBusinessType} a ${changes.nextBusinessType}. Esto modificará textos, navegación y módulos visibles de la aplicación.`;
  }

  const fields = changes.changedBrandingFields
    .map((f) => BRANDING_FIELD_LABELS[f])
    .join(", ");

  return `Estás a punto de actualizar el branding principal (${fields}). Esto afectará textos visibles en la app (cabecera, auth, dashboard).`;
}
