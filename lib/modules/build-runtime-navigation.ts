import { routes } from "@/lib/routes";
import { getModuleByKey } from "@/lib/modules/module-helpers";
import { MODULES_CATALOG } from "@/lib/modules/modules-catalog";
import type { AppModuleDefinition, AppModuleKey } from "@/types/app-module";
import type { ItemsModuleConfig } from "@/types/business";
import type { RuntimeNavItem } from "@/types/runtime-business";
import { getModuleDisplayLabel } from "@/lib/modules/module-labels";
import { getVisibleAdminModules } from "@/lib/modules/module-visibility";

const ADMIN_NAV_MODULE_ORDER: AppModuleKey[] = [
  "users",
  "settings",
  "audit",
];

function adminModuleNavLabel(key: AppModuleKey): string {
  switch (key) {
    case "users":
      return routes.adminUsers.label;
    case "audit":
      return routes.adminAudit.label;
    case "settings":
      return routes.adminSettings.label;
    default:
      return getModuleByKey(key)?.label ?? key;
  }
}

/** Menú privado: dashboard y perfil siempre; items si está activo. */
export function buildPrivateNavItems(
  resolvedEnabledModules: readonly AppModuleKey[],
  dashboardTitle: string,
  itemsModule: ItemsModuleConfig,
): RuntimeNavItem[] {
  const items: RuntimeNavItem[] = [
    { label: dashboardTitle, href: routes.dashboard.href },
  ];

  if (resolvedEnabledModules.includes("items")) {
    items.push({
      label: itemsModule.label,
      href: routes.items.href,
    });
  }

  items.push({
    label: routes.profile.label,
    href: routes.profile.href,
  });

  return items;
}

/** Menú admin: hub + módulos admin activos con navegación en catálogo. */
export function buildAdminNavItems(
  resolvedEnabledModules: readonly AppModuleKey[],
): RuntimeNavItem[] {
  const visibleAdminModules = getVisibleAdminModules(resolvedEnabledModules);

  if (visibleAdminModules.length === 0) {
    return [];
  }

  const items: RuntimeNavItem[] = [
    { label: routes.admin.label, href: routes.admin.href },
  ];

  for (const key of ADMIN_NAV_MODULE_ORDER) {
    if (!resolvedEnabledModules.includes(key)) {
      continue;
    }
    const definition = getModuleByKey(key);
    if (!definition?.navigation?.href) {
      continue;
    }
    items.push({
      label: adminModuleNavLabel(key),
      href: definition.navigation.href,
    });
  }

  return items;
}

/** Labels visibles en dashboard para módulos admin activos. */
export function getDashboardAdminModuleLabels(
  resolvedEnabledModules: readonly AppModuleKey[],
  itemsModuleLabel: string,
): { key: AppModuleKey; label: string; href: string }[] {
  const links: { key: AppModuleKey; label: string; href: string }[] = [];

  for (const key of ADMIN_NAV_MODULE_ORDER) {
    if (!resolvedEnabledModules.includes(key)) {
      continue;
    }
    const definition = getModuleByKey(key);
    if (!definition?.navigation?.href) {
      continue;
    }
    links.push({
      key,
      label: getModuleDisplayLabel(key, itemsModuleLabel),
      href: definition.navigation.href,
    });
  }

  return links;
}

export function getCatalogNavOrder(): AppModuleKey[] {
  return MODULES_CATALOG.map((module) => module.key);
}
