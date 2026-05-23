import "server-only";

import {
  getDefaultEnabledModules,
  getModulesForBusinessType,
} from "@/lib/modules/module-helpers";
import {
  buildAdminNavItems,
  buildPrivateNavItems,
} from "@/lib/modules/build-runtime-navigation";
import { resolveEnabledModules } from "@/lib/modules/module-runtime";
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

    const privateNavItems = buildPrivateNavItems(
      resolvedEnabledModules,
      state.site.dashboardTitle,
      state.modules.items,
    );
    const adminNavItems = buildAdminNavItems(resolvedEnabledModules);

    return {
      source: resolved.source,
      activeBusinessType: state.activeBusinessType,
      itemsModule: state.modules.items,
      moduleFields,
      availableModules,
      defaultEnabledModules,
      resolvedEnabledModules,
      enabledModules,
      privateNavItems,
      adminNavItems,
    };
  },
);
