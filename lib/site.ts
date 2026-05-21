/**
 * Configuración global de la plantilla.
 * Edita `lib/site-config.ts` (identidad) y `lib/business-presets.ts` (textos por negocio).
 * El preset activo se elige con `siteConfig.business.type`.
 */
export { siteConfig } from "@/lib/site-config";
export {
  activeBusinessPreset,
  activeBusinessType,
  site,
} from "@/lib/business-config";

/** Server-only: branding resuelto en runtime (DB + archivos). Ver `lib/runtime-site.ts`. */
export type { RuntimeSiteBranding } from "@/types/runtime-site";
