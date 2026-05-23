import { ROLES, type UserRole } from "@/types/roles";

export const ASSIGNABLE_ROLES = [
  ROLES.USER,
  ROLES.ADMIN,
  ROLES.SUPERADMIN,
] as const;

export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];

export function isAssignableRole(value: string): value is AssignableRole {
  return (ASSIGNABLE_ROLES as readonly string[]).includes(value);
}

/** Superadmin no puede editar su propio rol en la UI. */
export function isSelfRoleTarget(actorId: string, targetUserId: string): boolean {
  return actorId === targetUserId;
}

export function countSuperAdminsInList(
  users: { role: UserRole }[],
): number {
  return users.filter((u) => u.role === ROLES.SUPERADMIN).length;
}

/**
 * ¿Quitar superadmin a este usuario dejaría la instancia sin superadmin?
 */
export function wouldRemoveLastSuperadmin(
  users: { id: string; role: UserRole }[],
  targetUserId: string,
  newRole: UserRole,
): boolean {
  const target = users.find((u) => u.id === targetUserId);
  if (!target || target.role !== ROLES.SUPERADMIN) {
    return false;
  }
  if (newRole === ROLES.SUPERADMIN) {
    return false;
  }
  return countSuperAdminsInList(users) <= 1;
}

export type RoleChangeValidationInput = {
  actorId: string;
  actorCanManage: boolean;
  targetUserId: string;
  targetCurrentRole: UserRole;
  newRole: AssignableRole;
  superadminCount: number;
};

export type RoleChangeValidationResult =
  | { ok: true }
  | { ok: false; error: string };

export function validateRoleChange(
  input: RoleChangeValidationInput,
): RoleChangeValidationResult {
  if (!input.actorCanManage) {
    return {
      ok: false,
      error: "Solo un superadmin puede cambiar roles.",
    };
  }

  if (!isAssignableRole(input.newRole)) {
    return { ok: false, error: "El rol seleccionado no es válido." };
  }

  if (isSelfRoleTarget(input.actorId, input.targetUserId)) {
    return {
      ok: false,
      error: "No puedes cambiar tu propio rol.",
    };
  }

  if (input.targetCurrentRole === input.newRole) {
    return { ok: false, error: "El usuario ya tiene ese rol." };
  }

  if (
    input.targetCurrentRole === ROLES.SUPERADMIN &&
    input.newRole !== ROLES.SUPERADMIN &&
    input.superadminCount <= 1
  ) {
    return {
      ok: false,
      error: "Debe existir al menos un superadmin.",
    };
  }

  return { ok: true };
}

/** Alias semántico para UI (fila bloqueada). */
export function isProtectedSuperadminRow(
  actorId: string,
  targetUserId: string,
): boolean {
  return isSelfRoleTarget(actorId, targetUserId);
}

export function canChangeUserRole(actorCanManage: boolean): boolean {
  return actorCanManage;
}
