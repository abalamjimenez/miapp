export const ROLES = {
  USER: "user",
  ADMIN: "admin",
  SUPERADMIN: "superadmin",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

const ADMIN_ROLES: readonly UserRole[] = [ROLES.ADMIN, ROLES.SUPERADMIN];

export function isSuperAdminRole(
  role: string | null | undefined,
): role is typeof ROLES.SUPERADMIN {
  return role === ROLES.SUPERADMIN;
}

/** `admin` y `superadmin` (Fase 10A). */
export function isAdminRole(
  role: string | null | undefined,
): role is typeof ROLES.ADMIN | typeof ROLES.SUPERADMIN {
  return role === ROLES.ADMIN || role === ROLES.SUPERADMIN;
}

/** Alias de `isAdminRole` (compatibilidad). */
export const isAdmin = isAdminRole;

export function normalizeRole(role: string | null | undefined): UserRole {
  if (role === ROLES.SUPERADMIN) {
    return ROLES.SUPERADMIN;
  }
  if (role === ROLES.ADMIN) {
    return ROLES.ADMIN;
  }
  return ROLES.USER;
}

export function formatRoleLabel(role: UserRole | string): string {
  switch (role) {
    case ROLES.SUPERADMIN:
      return "Superadmin";
    case ROLES.ADMIN:
      return "Admin";
    case ROLES.USER:
      return "User";
    default:
      return String(role);
  }
}
