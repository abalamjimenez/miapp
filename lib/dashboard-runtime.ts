import "server-only";

import type { RuntimeBusinessSnapshot } from "@/types/runtime-business";
import type { RuntimeSiteBranding } from "@/types/runtime-site";
import type { ItemsModuleConfig } from "@/types/business";

export type DashboardCopy = {
  pageTitle: string;
  pageDescription: string;
  welcomeLead: string;
  welcomeHint: string;
  overviewText: string;
  metrics: {
    totalLabel: string;
    activeLabel: string;
  };
  actions: {
    viewLabel: string;
    createLabel: string;
  };
};

export function buildDashboardCopy(
  branding: RuntimeSiteBranding,
  itemsModule: ItemsModuleConfig,
): DashboardCopy {
  const pluralLower = itemsModule.label.toLowerCase();
  const singularLower = itemsModule.singularLabel.toLowerCase();

  return {
    pageTitle: branding.dashboardTitle,
    pageDescription: `Resumen de ${pluralLower}`,
    welcomeLead: `Administra tus ${pluralLower} desde un solo lugar.`,
    welcomeHint: branding.slogan
      ? `${branding.appName} — ${branding.slogan}`
      : branding.appName,
    overviewText: `Accede al listado de ${pluralLower}, crea un nuevo ${singularLower} o revisa tu perfil desde el menú lateral.`,
    metrics: {
      totalLabel: `Total ${pluralLower}`,
      activeLabel: `${itemsModule.singularLabel}s activos`,
    },
    actions: {
      viewLabel: `Ver ${pluralLower}`,
      createLabel: itemsModule.actions.create,
    },
  };
}

export function buildDashboardCopyFromRuntime(
  branding: RuntimeSiteBranding,
  runtime: RuntimeBusinessSnapshot,
): DashboardCopy {
  return buildDashboardCopy(branding, runtime.itemsModule);
}
