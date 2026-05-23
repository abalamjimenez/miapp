import type { BusinessType } from "@/types/business";

/**
 * Configuración editable de la instancia (marca, URL, tipo de negocio).
 * Los textos del CRUD y campos se resuelven desde el preset en `lib/business-presets.ts`
 * según `business.type`.
 */
export const siteConfig = {
  appName: "NailsByShecc",
  appShortName: "NailsByShecc",
  appDescription:
    "NailsByShecc es una empresa de belleza dedicada a servicios de belleza y cuidado personal.",

  appUrl:
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000"),

  dashboardTitle: "Panel principal",

  defaultRole: "user",

  /** Si false, /registro queda bloqueado (override en site_settings). */
  allowPublicRegistration: true,

  business: {
    type: "beauty_salon" satisfies BusinessType,
    name: "NailsByShecc",
    category: "Belleza y cuidado personal",
  },

  branding: {
    logoText: "NailsByShecc",
    /** Opcional: descomenta para forzar un slogan distinto al del preset */
    // slogan: "Tu slogan personalizado",
  },
} as const;
