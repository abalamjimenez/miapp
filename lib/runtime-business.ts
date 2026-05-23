import "server-only";

import {
  getDefaultEnabledModules,
  getModulesForBusinessType,
} from "@/lib/modules/module-helpers";
import { resolveEnabledModules } from "@/lib/modules/module-runtime";
import { routes } from "@/lib/routes";
import { ROUTES } from "@/lib/routes";
import {
  getResolvedBusinessState,
  getResolvedSiteConfig,
} from "@/lib/site-settings";
import type { RuntimeBusinessSnapshot } from "@/types/runtime-business";
import type { ModuleFieldConfig } from "@/types/module-field";
import { cache } from "react";

export type { RuntimeBusinessSnapshot } from "@/types/runtime-business";

/**
 * Módulos, campos y navegación resueltos en runtime (DB + archivos + preset).
 */
export const getRuntimeBusinessState = cache(
  async (): Promise<RuntimeBusinessSnapshot> => {
    const resolved = await getResolvedSiteConfig();
    const state = getResolvedBusinessState(resolved.config);

    const moduleFields = [...state.moduleFields.items] as ModuleFieldConfig[];
    const availableModules = getModulesForBusinessType(state.activeBusinessType);
    const defaultEnabledModules = getDefaultEnabledModules(
      state.activeBusinessType,
    );
    const enabledModules = resolved.config.enabledModules;
    const resolvedEnabledModules = resolveEnabledModules(
      state.activeBusinessType,
      enabledModules,
    );

    return {
      source: resolved.source,
      activeBusinessType: state.activeBusinessType,
      itemsModule: state.modules.items,
      moduleFields,
      availableModules,
      defaultEnabledModules,
      resolvedEnabledModules,
      enabledModules,
      privateNavItems: [
        {
          label: state.site.dashboardTitle,
          href: ROUTES.DASHBOARD,
        },
        {
          label: state.modules.items.label,
          href: ROUTES.ITEMS,
        },
        {
          label: routes.profile.label,
          href: ROUTES.PROFILE,
        },
      ],
      adminNavItems: [
        {
          label: routes.admin.label,
          href: ROUTES.ADMIN,
        },
        {
          label: routes.adminUsers.label,
          href: ROUTES.ADMIN_USERS,
        },
        {
          label: routes.adminSettings.label,
          href: ROUTES.ADMIN_SETTINGS,
        },
        {
          label: routes.adminAudit.label,
          href: ROUTES.ADMIN_AUDIT,
        },
      ],
    };
  },
);
