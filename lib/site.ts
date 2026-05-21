/**
 * Configuración global de la plantilla.
 * Edita estos valores al adaptar el proyecto a tu producto o negocio.
 */
export const site = {
  appName: "MiApp",
  appDescription: "Plantilla base con Next.js, Supabase y Vercel",
  appUrl:
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000"),
  dashboardTitle: "Dashboard",
  defaultRole: "user",
} as const;
