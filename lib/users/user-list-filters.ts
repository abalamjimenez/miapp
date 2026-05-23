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
import type { AdminUserListItem } from "@/types/admin-user";
import { ROLES, type UserRole } from "@/types/roles";

export type UserRoleFilter = "all" | UserRole;
export type UserActiveFilter = "all" | "true" | "false";
export type UserPasswordFilter = "all" | "temporary" | "updated";

export type UserListFilters = {
  q: string;
  role: UserRoleFilter;
  active: UserActiveFilter;
  password: UserPasswordFilter;
};

export const USER_ROLE_FILTER_OPTIONS: { value: UserRoleFilter; label: string }[] =
  [
    { value: "all", label: "Todos los roles" },
    { value: ROLES.USER, label: "User" },
    { value: ROLES.ADMIN, label: "Admin" },
    { value: ROLES.SUPERADMIN, label: "Superadmin" },
  ];

export const USER_ACTIVE_FILTER_OPTIONS: {
  value: UserActiveFilter;
  label: string;
}[] = [
  { value: "all", label: "Todos los estados" },
  { value: "true", label: "Activo" },
  { value: "false", label: "Desactivado" },
];

export const USER_PASSWORD_FILTER_OPTIONS: {
  value: UserPasswordFilter;
  label: string;
}[] = [
  { value: "all", label: "Todas las contraseñas" },
  { value: "temporary", label: "Contraseña temporal" },
  { value: "updated", label: "Contraseña actualizada" },
];

function parseRoleFilter(value: string): UserRoleFilter {
  if (value === ROLES.USER || value === ROLES.ADMIN || value === ROLES.SUPERADMIN) {
    return value;
  }
  return "all";
}

function parseActiveFilter(value: string): UserActiveFilter {
  if (value === "true" || value === "false") {
    return value;
  }
  return "all";
}

function parsePasswordFilter(value: string): UserPasswordFilter {
  if (value === "temporary" || value === "updated") {
    return value;
  }
  return "all";
}

export function parseUserListFilters(
  params: Record<string, string | string[] | undefined>,
): UserListFilters {
  return {
    q: readSearchParam(params, "q"),
    role: parseRoleFilter(readSearchParam(params, "role")),
    active: parseActiveFilter(readSearchParam(params, "active")),
    password: parsePasswordFilter(readSearchParam(params, "password")),
  };
}

export function hasActiveUserListFilters(filters: UserListFilters): boolean {
  return (
    filters.q.length > 0 ||
    filters.role !== "all" ||
    filters.active !== "all" ||
    filters.password !== "all"
  );
}

export function userListQueryEntries(
  filters: UserListFilters,
  pagination?: PaginationParams,
): Record<string, string | undefined> {
  return {
    q: filters.q || undefined,
    role: filters.role !== "all" ? filters.role : undefined,
    active: filters.active !== "all" ? filters.active : undefined,
    password: filters.password !== "all" ? filters.password : undefined,
    ...(pagination ? paginationQueryEntries(pagination) : {}),
  };
}

export function buildUserListHref(
  filters: UserListFilters,
  pagination: PaginationParams,
): string {
  return `${ROUTES.ADMIN_USERS}${buildFilterQueryString(
    userListQueryEntries(filters, pagination),
  )}`;
}

export function buildUserListExportHref(filters: UserListFilters): string {
  return `${ROUTES.ADMIN_USERS}/export${buildFilterQueryString(
    userListQueryEntries(filters),
  )}`;
}

/** Filtros nuevos → página 1; conserva perPage si se indica. */
export function buildUserListFilterHref(
  filters: UserListFilters,
  options?: { perPage?: PaginationParams["perPage"] },
): string {
  return buildUserListHref(filters, {
    page: DEFAULT_PAGE,
    perPage: options?.perPage ?? DEFAULT_PER_PAGE,
  });
}

export function applyUserListFilters(
  users: AdminUserListItem[],
  filters: UserListFilters,
): AdminUserListItem[] {
  return users.filter((user) => {
    if (filters.q) {
      const q = filters.q.toLowerCase();
      const emailMatch = (user.email ?? "").toLowerCase().includes(q);
      if (!emailMatch) {
        return false;
      }
    }

    if (filters.role !== "all" && user.role !== filters.role) {
      return false;
    }

    if (filters.active === "true" && !user.isActive) {
      return false;
    }
    if (filters.active === "false" && user.isActive) {
      return false;
    }

    if (filters.password === "temporary" && !user.mustChangePassword) {
      return false;
    }
    if (filters.password === "updated" && user.mustChangePassword) {
      return false;
    }

    return true;
  });
}
