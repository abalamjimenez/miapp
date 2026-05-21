"use client";

import { createClient } from "@/lib/supabase/client";
import {
  BRANDING_BUCKET,
  buildBrandLogoStoragePath,
  extractBrandingStoragePath,
  getBrandLogoPublicUrl,
  validateBrandLogoFile,
} from "@/lib/storage/branding-storage";

export type UploadBrandLogoResult =
  | { ok: true; publicUrl: string; storagePath: string }
  | { ok: false; error: string };

export type UploadBrandLogoOptions = {
  /** Si la URL anterior es de este bucket, se intenta eliminar. */
  previousPublicUrl?: string | null;
};

async function removeBrandLogoByPublicUrl(
  publicUrl: string | null | undefined,
): Promise<void> {
  if (!publicUrl) {
    return;
  }

  const path = extractBrandingStoragePath(publicUrl);
  if (!path) {
    return;
  }

  const supabase = createClient();
  await supabase.storage.from(BRANDING_BUCKET).remove([path]);
}

/**
 * Sube un logo al bucket `branding` con la sesión del usuario (RLS: solo admin).
 * No usa service role.
 */
export async function uploadBrandLogo(
  file: File,
  options: UploadBrandLogoOptions = {},
): Promise<UploadBrandLogoResult> {
  const validation = validateBrandLogoFile(file);
  if (!validation.ok) {
    return validation;
  }

  const supabase = createClient();
  const storagePath = buildBrandLogoStoragePath(file);

  const { error: uploadError } = await supabase.storage
    .from(BRANDING_BUCKET)
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    const message =
      uploadError.message.includes("row-level security") ||
      uploadError.message.includes("policy")
        ? "No tienes permiso para subir logos. Debes ser administrador."
        : uploadError.message;

    return {
      ok: false,
      error: message || "No se pudo subir el logo.",
    };
  }

  const publicUrl = getBrandLogoPublicUrl(storagePath);

  if (options.previousPublicUrl && options.previousPublicUrl !== publicUrl) {
    await removeBrandLogoByPublicUrl(options.previousPublicUrl);
  }

  return { ok: true, publicUrl, storagePath };
}

export { getBrandLogoPublicUrl };
