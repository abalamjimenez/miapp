"use server";

import { ADMIN_AUDIT_ACTIONS } from "@/lib/audit/admin-audit-actions";
import { createAdminAuditLog } from "@/lib/audit/admin-audit-log";
import { getSettingsChangedFields } from "@/lib/audit/settings-audit-metadata";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { ROUTES } from "@/lib/routes";
import {
  formPayloadToRow,
  parseSiteSettingsForm,
} from "@/lib/site-settings-form";
import { getSiteSettings } from "@/lib/site-settings";
import { createClient } from "@/lib/supabase/server";
import { isAdminRole } from "@/types/roles";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type SiteSettingsActionState = {
  success?: boolean;
  error?: string;
};

export type ResetSiteSettingsState = {
  success?: boolean;
  error?: string;
};

function revalidateSiteSettingsPaths() {
  revalidatePath(ROUTES.ADMIN_SETTINGS);
  revalidatePath(ROUTES.HOME);
  revalidatePath(ROUTES.LOGIN);
  revalidatePath(ROUTES.REGISTER);
  revalidatePath(ROUTES.DASHBOARD);
  revalidatePath(ROUTES.ITEMS);
}

async function requireAdminForSettings(): Promise<
  { ok: true } | { ok: false; error: string }
> {
  const profile = await getCurrentProfile();

  if (!profile) {
    return { ok: false, error: "Debes iniciar sesión." };
  }

  if (!isAdminRole(profile.role)) {
    return { ok: false, error: "No tienes permiso para modificar la configuración." };
  }

  return { ok: true };
}

export async function saveSiteSettings(
  _prevState: SiteSettingsActionState,
  formData: FormData,
): Promise<SiteSettingsActionState> {
  const auth = await requireAdminForSettings();
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = parseSiteSettingsForm(formData);

  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const supabase = await createClient();
  const existing = await getSiteSettings();
  const row = formPayloadToRow(parsed.data);

  if (existing) {
    const { error } = await supabase
      .from("site_settings")
      .update(row)
      .eq("id", existing.id);

    if (error) {
      return {
        error: error.message || "No se pudo actualizar la configuración.",
      };
    }
  } else {
    const { error } = await supabase.from("site_settings").insert({
      singleton_key: 1,
      ...row,
    });

    if (error) {
      return {
        error: error.message || "No se pudo guardar la configuración.",
      };
    }
  }

  revalidateSiteSettingsPaths();

  const changedFields = existing
    ? getSettingsChangedFields(existing, row)
    : Object.keys(row);

  void createAdminAuditLog({
    action: ADMIN_AUDIT_ACTIONS.SETTINGS_UPDATED,
    targetType: "settings",
    targetId: existing?.id ?? "site_settings",
    metadata: {
      source: "database",
      changed_fields: changedFields,
    },
  });

  return { success: true };
}

export async function resetSiteSettings(
  _prevState: ResetSiteSettingsState,
  _formData: FormData,
): Promise<ResetSiteSettingsState> {
  const auth = await requireAdminForSettings();
  if (!auth.ok) {
    return { error: auth.error };
  }

  const existing = await getSiteSettings();

  if (existing) {
    const supabase = await createClient();

    const { error } = await supabase
      .from("site_settings")
      .delete()
      .eq("singleton_key", 1);

    if (error) {
      return {
        error:
          error.message ||
          "No se pudo eliminar la configuración persistida.",
      };
    }
  }

  revalidateSiteSettingsPaths();

  void createAdminAuditLog({
    action: ADMIN_AUDIT_ACTIONS.SETTINGS_RESET,
    targetType: "settings",
    targetId: existing?.id ?? "site_settings",
    metadata: {
      source_after: "file",
      had_database_row: Boolean(existing),
    },
  });

  redirect(ROUTES.ADMIN_SETTINGS);
}
