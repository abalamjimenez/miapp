import { modules } from "@/lib/modules";
import { site } from "@/lib/site";

/**
 * Rutas y menú (síncrono, labels de items desde archivos).
 * Sidebar y /items usan labels runtime: `getRuntimeBusinessState()`.
 * Los `href` no cambian (`/items`, `/dashboard`, etc.).
 */
export const routes = {
  home: {
    label: "Inicio",
    href: "/",
  },
  login: {
    label: "Iniciar sesión",
    href: "/login",
  },
  register: {
    label: "Registrarme",
    href: "/registro",
  },
  dashboard: {
    label: site.dashboardTitle,
    href: "/dashboard",
  },
  items: {
    label: modules.items.label,
    singularLabel: modules.items.singularLabel,
    href: "/items",
  },
  profile: {
    label: "Perfil",
    href: "/perfil",
  },
  admin: {
    label: "Administración",
    href: "/admin",
  },
  adminSettings: {
    label: "Configuración",
    href: "/admin/settings",
  },
  adminUsers: {
    label: "Usuarios",
    href: "/admin/users",
  },
  adminAudit: {
    label: "Auditoría",
    href: "/admin/audit",
  },
} as const;

export const privateNavItems = [
  routes.dashboard,
  routes.items,
  routes.profile,
] as const;

export const adminNavItems = [
  routes.admin,
  routes.adminUsers,
  routes.adminSettings,
  routes.adminAudit,
] as const;

/** Hrefs para redirects y Server Actions (compatibilidad) */
export const ROUTES = {
  HOME: routes.home.href,
  LOGIN: routes.login.href,
  REGISTER: routes.register.href,
  DASHBOARD: routes.dashboard.href,
  PROFILE: routes.profile.href,
  ADMIN: routes.admin.href,
  ADMIN_SETTINGS: routes.adminSettings.href,
  ADMIN_USERS: routes.adminUsers.href,
  ADMIN_AUDIT: routes.adminAudit.href,
  ITEMS: routes.items.href,
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

export type NavItem = {
  label: string;
  href: string;
};
