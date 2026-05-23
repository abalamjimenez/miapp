import "server-only";

import { getModuleByKey } from "@/lib/modules/module-helpers";
import { getModuleDisplayLabel } from "@/lib/modules/module-labels";
import { MODULES_CATALOG } from "@/lib/modules/modules-catalog";
import { isModuleEnabled } from "@/lib/modules/module-visibility";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { ROUTES } from "@/lib/routes";
import { isAppModuleKey } from "@/lib/modules/module-runtime";
import type { AppModuleKey } from "@/types/app-module";
import { redirect } from "next/navigation";

export const MODULE_DISABLED_SEARCH_PARAM = "module_disabled";

/** Rutas ordenadas por longitud (más específicas primero). */
const MODULE_ROUTE_ENTRIES = [...MODULES_CATALOG]
  .filter((module) => module.navigation?.href)
  .map((module) => ({
    key: module.key,
    href: module.navigation!.href,
  }))
  .sort((a, b) => b.href.length - a.href.length);

export function getModuleKeyForPath(pathname: string): AppModuleKey | null {
  const path = pathname.replace(/\/$/, "") || "/";

  for (const entry of MODULE_ROUTE_ENTRIES) {
    if (path === entry.href || path.startsWith(`${entry.href}/`)) {
      return entry.key;
    }
  }

  return null;
}

export function canAccessModuleRoute(
  moduleKey: AppModuleKey,
  resolvedEnabledModules: readonly AppModuleKey[],
): boolean {
  const definition = getModuleByKey(moduleKey);
  if (definition?.required) {
    return true;
  }
  return isModuleEnabled(moduleKey, resolvedEnabledModules);
}

export function isModuleRouteEnabled(
  pathname: string,
  resolvedEnabledModules: readonly AppModuleKey[],
): boolean {
  const moduleKey = getModuleKeyForPath(pathname);
  if (!moduleKey) {
    return true;
  }
  return canAccessModuleRoute(moduleKey, resolvedEnabledModules);
}

export function getDisabledModuleRedirect(moduleKey: AppModuleKey): string {
  return `${ROUTES.ADMIN}?${MODULE_DISABLED_SEARCH_PARAM}=${moduleKey}`;
}

export async function getResolvedEnabledModules(): Promise<AppModuleKey[]> {
  const runtime = await getRuntimeBusinessState();
  return runtime.resolvedEnabledModules;
}

export async function getModuleGuardLabel(
  moduleKey: AppModuleKey,
): Promise<string> {
  const runtime = await getRuntimeBusinessState();
  return getModuleDisplayLabel(moduleKey, runtime.itemsModule.label);
}

/**
 * SSR: redirige si el módulo no está activo (required nunca bloquea).
 */
export async function requireEnabledModule(moduleKey: AppModuleKey): Promise<void> {
  const runtime = await getRuntimeBusinessState();

  if (canAccessModuleRoute(moduleKey, runtime.resolvedEnabledModules)) {
    return;
  }

  redirect(getDisabledModuleRedirect(moduleKey));
}

/** Route handlers (export CSV): 403 si el módulo está desactivado. */
export async function requireEnabledModuleForExport(
  moduleKey: AppModuleKey,
): Promise<{ ok: true } | { ok: false; response: Response }> {
  const runtime = await getRuntimeBusinessState();

  if (canAccessModuleRoute(moduleKey, runtime.resolvedEnabledModules)) {
    return { ok: true };
  }

  const label = getModuleDisplayLabel(moduleKey, runtime.itemsModule.label);

  return {
    ok: false,
    response: new Response(
      `El módulo ${label} está desactivado.`,
      { status: 403 },
    ),
  };
}

/** Server Actions: error en lugar de redirect. */
export async function ensureEnabledModuleForAction(
  moduleKey: AppModuleKey,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const runtime = await getRuntimeBusinessState();

  if (canAccessModuleRoute(moduleKey, runtime.resolvedEnabledModules)) {
    return { ok: true };
  }

  const label = getModuleDisplayLabel(moduleKey, runtime.itemsModule.label);
  return {
    ok: false,
    error: `El módulo ${label} está desactivado.`,
  };
}

export function parseModuleDisabledParam(
  value: string | string[] | undefined,
): AppModuleKey | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !isAppModuleKey(raw)) {
    return null;
  }
  return raw;
}
