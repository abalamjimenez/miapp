import { isAdminRole, isSuperAdminRole, type UserRole } from "@/types/roles";

/** Acceso a `/admin/users` (lectura). Admin y superadmin. */
export function canAccessAdminUsers(role: UserRole): boolean {
  return isAdminRole(role);
}

/**
 * Gestión avanzada de usuarios (cambiar roles, crear, invitar).
 * Reservado a superadmin — Fases 10B.2+ / 10C.
 */
export function canManageUsers(role: UserRole): boolean {
  return isSuperAdminRole(role);
}
