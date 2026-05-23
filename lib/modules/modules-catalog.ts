import { ROUTES } from "@/lib/routes";
import type { AppModuleDefinition } from "@/types/app-module";

const ALL_PRESETS = [
  "beauty_salon",
  "restaurant",
  "ecommerce",
] as const;

/**
 * Catálogo global de módulos de la plantilla (Fase 11A).
 * Fuente única para activación dinámica, navegación y presets futuros.
 *
 * El label visible de `items` en UI sigue viniendo del preset de negocio
 * (`itemsModule` en runtime); aquí se documenta el módulo de forma genérica.
 */
export const MODULES_CATALOG = [
  {
    key: "items",
    label: "Catálogo",
    description:
      "CRUD principal de la plantilla (servicios, platillos o productos según el preset).",
    category: "core",
    adminOnly: false,
    required: true,
    defaultEnabled: true,
    availableIn: ALL_PRESETS,
    navigation: {
      href: ROUTES.ITEMS,
      icon: "package",
    },
  },
  {
    key: "users",
    label: "Usuarios",
    description:
      "Administración de cuentas, roles, estado activo y contraseñas temporales.",
    category: "admin",
    adminOnly: true,
    required: false,
    defaultEnabled: true,
    availableIn: ALL_PRESETS,
    navigation: {
      href: ROUTES.ADMIN_USERS,
      icon: "users",
    },
  },
  {
    key: "audit",
    label: "Auditoría",
    description:
      "Registro de acciones administrativas (usuarios, configuración, exportaciones).",
    category: "admin",
    adminOnly: true,
    required: false,
    defaultEnabled: true,
    availableIn: ALL_PRESETS,
    navigation: {
      href: ROUTES.ADMIN_AUDIT,
      icon: "shield",
    },
  },
  {
    key: "settings",
    label: "Configuración",
    description:
      "Branding, tipo de negocio y overrides híbridos archivo + base de datos.",
    category: "admin",
    adminOnly: true,
    required: true,
    defaultEnabled: true,
    availableIn: ALL_PRESETS,
    navigation: {
      href: ROUTES.ADMIN_SETTINGS,
      icon: "settings",
    },
  },
  {
    key: "branches",
    label: "Sucursales",
    description:
      "Gestión multi-sucursal (reservado para fases futuras; sin rutas activas).",
    category: "future",
    adminOnly: true,
    required: false,
    defaultEnabled: false,
    comingSoon: true,
    availableIn: ["beauty_salon"],
    navigation: {
      href: "/admin/branches",
      icon: "store",
    },
  },
] as const satisfies readonly AppModuleDefinition[];

export type CatalogModule = (typeof MODULES_CATALOG)[number];
