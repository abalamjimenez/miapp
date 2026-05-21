/**
 * Rutas principales de la aplicación.
 * Usa estas constantes en lugar de strings sueltos para evitar errores al renombrar rutas.
 */
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/registro",
  DASHBOARD: "/dashboard",
  PROFILE: "/perfil",
  ADMIN: "/admin",
  ITEMS: "/items",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
