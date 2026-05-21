/** Bucket público existente en Supabase (Fase 8C.2B). */

export const BRANDING_BUCKET = "branding";

export const BRAND_LOGO_MAX_BYTES = 2 * 1024 * 1024;

export const BRAND_LOGO_ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
] as const;

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

export function extensionFromMime(mime: string): string | null {
  return MIME_TO_EXT[mime] ?? null;
}

export function validateBrandLogoFile(
  file: File,
): { ok: true } | { ok: false; error: string } {
  if (!BRAND_LOGO_ALLOWED_MIME_TYPES.includes(file.type as (typeof BRAND_LOGO_ALLOWED_MIME_TYPES)[number])) {
    return {
      ok: false,
      error: "Formato no permitido. Usa PNG, JPEG, WebP o SVG.",
    };
  }

  if (file.size > BRAND_LOGO_MAX_BYTES) {
    return {
      ok: false,
      error: "El archivo supera el límite de 2 MB.",
    };
  }

  if (file.size === 0) {
    return { ok: false, error: "El archivo está vacío." };
  }

  return { ok: true };
}

export function buildBrandLogoStoragePath(file: File): string {
  const ext = extensionFromMime(file.type) ?? "png";
  return `logo-${crypto.randomUUID()}.${ext}`;
}

/** Ruta dentro del bucket a partir de la URL pública de Supabase. */
export function extractBrandingStoragePath(publicUrl: string): string | null {
  try {
    const url = new URL(publicUrl);
    const marker = `/storage/v1/object/public/${BRANDING_BUCKET}/`;
    const index = url.pathname.indexOf(marker);
    if (index === -1) {
      return null;
    }
    const path = url.pathname.slice(index + marker.length);
    return path ? decodeURIComponent(path) : null;
  } catch {
    return null;
  }
}

export function getBrandLogoPublicUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
  const encodedPath = storagePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `${base}/storage/v1/object/public/${BRANDING_BUCKET}/${encodedPath}`;
}
