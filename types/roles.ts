export const ROLES = {
  USER: "user",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export function isAdmin(role: string | null | undefined): role is typeof ROLES.ADMIN {
  return role === ROLES.ADMIN;
}

export function normalizeRole(role: string | null | undefined): UserRole {
  return isAdmin(role) ? ROLES.ADMIN : ROLES.USER;
}
