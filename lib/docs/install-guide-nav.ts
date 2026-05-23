export type InstallGuideNavItem = {
  id: string;
  title: string;
};

export const INSTALL_GUIDE_NAV: InstallGuideNavItem[] = [
  { id: "introduccion", title: "Introducción" },
  { id: "requisitos", title: "Requisitos" },
  { id: "clonar-repositorio", title: "Clonar repositorio" },
  { id: "variables-entorno", title: "Variables de entorno" },
  { id: "supabase-proyecto", title: "Proyecto Supabase" },
  { id: "sql-orden", title: "SQL en orden" },
  { id: "storage-branding", title: "Storage branding" },
  { id: "proyecto-local", title: "Proyecto local" },
  { id: "primer-usuario", title: "Primer usuario" },
  { id: "rol-admin", title: "Rol admin" },
  { id: "superadmin-registro", title: "Superadmin y registro" },
  { id: "admin-settings", title: "/admin/settings" },
  { id: "probar-funcionalidades", title: "Probar funcionalidades" },
  { id: "deploy-vercel", title: "Deploy en Vercel" },
  { id: "checklist-produccion", title: "Checklist producción" },
  { id: "arquitectura", title: "Arquitectura" },
  { id: "recomendaciones-comerciales", title: "Recomendaciones comerciales" },
  { id: "futuras-extensiones", title: "Futuras extensiones" },
];

export const INSTALL_GUIDE_DEFAULT_SECTION_ID = INSTALL_GUIDE_NAV[0].id;

export const SQL_MIGRATION_FILES = [
  "001-profiles-and-roles.sql",
  "002-items.sql",
  "003-items-price-duration.sql",
  "004-site-settings.sql",
  "005-site-settings-accent-color.sql",
  "006-site-settings-logo-image-url.sql",
  "007-site-settings-logo-size.sql",
  "008-branding-storage-policies.sql",
  "009-superadmin-and-registration-settings.sql",
  "010-admin-users-list.sql",
  "011-user-role-management.sql",
  "012-user-active-status.sql",
  "013-force-temporary-password-change.sql",
  "014-admin-audit-logs.sql",
  "015-audit-logs-list-limit.sql",
  "016-enabled-modules.sql",
] as const;
