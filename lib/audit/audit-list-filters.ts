import {
  ADMIN_AUDIT_ACTIONS,
  type AdminAuditAction,
} from "@/lib/audit/admin-audit-actions";
import {
  buildFilterQueryString,
  matchesQuery,
  readSearchParam,
} from "@/lib/admin/list-filter-utils";
import {
  DEFAULT_PAGE,
  DEFAULT_PER_PAGE,
  paginationQueryEntries,
  type PaginationParams,
} from "@/lib/pagination/pagination-search-params";
import { ROUTES } from "@/lib/routes";
import type { AdminAuditLogItem } from "@/types/admin-audit-log";

export type AuditActionFilter = "all" | AdminAuditAction;
export type AuditDateRangeFilter = "all" | "today" | "7d" | "30d";

export type AuditListFilters = {
  q: string;
  action: AuditActionFilter;
  range: AuditDateRangeFilter;
};

export const AUDIT_ACTION_FILTER_OPTIONS: {
  value: AuditActionFilter;
  label: string;
}[] = [
  { value: "all", label: "Todas las acciones" },
  {
    value: ADMIN_AUDIT_ACTIONS.USER_CREATED,
    label: "Usuario creado",
  },
  {
    value: ADMIN_AUDIT_ACTIONS.USER_ROLE_CHANGED,
    label: "Rol cambiado",
  },
  {
    value: ADMIN_AUDIT_ACTIONS.USER_ACTIVATED,
    label: "Usuario activado",
  },
  {
    value: ADMIN_AUDIT_ACTIONS.USER_DEACTIVATED,
    label: "Usuario desactivado",
  },
  {
    value: ADMIN_AUDIT_ACTIONS.USER_PASSWORD_RESET,
    label: "Contraseña temporal asignada",
  },
  {
    value: ADMIN_AUDIT_ACTIONS.SETTINGS_UPDATED,
    label: "Configuración actualizada",
  },
  {
    value: ADMIN_AUDIT_ACTIONS.SETTINGS_RESET,
    label: "Configuración restaurada",
  },
];

export const AUDIT_DATE_RANGE_OPTIONS: {
  value: AuditDateRangeFilter;
  label: string;
}[] = [
  { value: "all", label: "Todas las fechas" },
  { value: "today", label: "Hoy" },
  { value: "7d", label: "Últimos 7 días" },
  { value: "30d", label: "Últimos 30 días" },
];

const AUDIT_ACTION_VALUES = new Set<string>(Object.values(ADMIN_AUDIT_ACTIONS));

function parseActionFilter(value: string): AuditActionFilter {
  if (AUDIT_ACTION_VALUES.has(value)) {
    return value as AdminAuditAction;
  }
  return "all";
}

function parseRangeFilter(value: string): AuditDateRangeFilter {
  if (value === "today" || value === "7d" || value === "30d") {
    return value;
  }
  return "all";
}

export function parseAuditListFilters(
  params: Record<string, string | string[] | undefined>,
): AuditListFilters {
  return {
    q: readSearchParam(params, "q"),
    action: parseActionFilter(readSearchParam(params, "action")),
    range: parseRangeFilter(readSearchParam(params, "range")),
  };
}

export function hasActiveAuditListFilters(filters: AuditListFilters): boolean {
  return (
    filters.q.length > 0 ||
    filters.action !== "all" ||
    filters.range !== "all"
  );
}

export function auditListQueryEntries(
  filters: AuditListFilters,
  pagination?: PaginationParams,
): Record<string, string | undefined> {
  return {
    q: filters.q || undefined,
    action: filters.action !== "all" ? filters.action : undefined,
    range: filters.range !== "all" ? filters.range : undefined,
    ...(pagination ? paginationQueryEntries(pagination) : {}),
  };
}

export function buildAuditListHref(
  filters: AuditListFilters,
  pagination: PaginationParams,
): string {
  return `${ROUTES.ADMIN_AUDIT}${buildFilterQueryString(
    auditListQueryEntries(filters, pagination),
  )}`;
}

export function buildAuditListExportHref(filters: AuditListFilters): string {
  return `${ROUTES.ADMIN_AUDIT}/export${buildFilterQueryString(
    auditListQueryEntries(filters),
  )}`;
}

export function buildAuditListFilterHref(
  filters: AuditListFilters,
  options?: { perPage?: PaginationParams["perPage"] },
): string {
  return buildAuditListHref(filters, {
    page: DEFAULT_PAGE,
    perPage: options?.perPage ?? DEFAULT_PER_PAGE,
  });
}

function getRangeStart(range: AuditDateRangeFilter): Date | null {
  const now = new Date();

  if (range === "today") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return start;
  }

  if (range === "7d") {
    const start = new Date(now);
    start.setDate(start.getDate() - 7);
    return start;
  }

  if (range === "30d") {
    const start = new Date(now);
    start.setDate(start.getDate() - 30);
    return start;
  }

  return null;
}

function isWithinAuditDateRange(
  createdAt: string,
  range: AuditDateRangeFilter,
): boolean {
  const start = getRangeStart(range);
  if (!start) {
    return true;
  }

  const date = new Date(createdAt);
  return !Number.isNaN(date.getTime()) && date >= start;
}

export function applyAuditListFilters(
  logs: AdminAuditLogItem[],
  filters: AuditListFilters,
): AdminAuditLogItem[] {
  return logs.filter((log) => {
    if (filters.action !== "all" && log.action !== filters.action) {
      return false;
    }

    if (!isWithinAuditDateRange(log.createdAt, filters.range)) {
      return false;
    }

    if (filters.q) {
      const q = filters.q.toLowerCase();
      const matches =
        matchesQuery(log.actorEmail, q) ||
        matchesQuery(log.actorFullName, q) ||
        matchesQuery(log.targetEmail, q) ||
        matchesQuery(log.targetId, q) ||
        matchesQuery(log.targetType, q) ||
        matchesQuery(log.action, q);

      if (!matches) {
        return false;
      }
    }

    return true;
  });
}
