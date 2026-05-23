import { ROLES, type UserRole } from "@/types/roles";

export function isUserActive(isActive: boolean): boolean {
  return isActive;
}

export function isSelfActiveTarget(actorId: string, targetUserId: string): boolean {
  return actorId === targetUserId;
}

export function countActiveSuperAdminsInList(
  users: { role: UserRole; isActive: boolean }[],
): number {
  return users.filter(
    (u) => u.role === ROLES.SUPERADMIN && u.isActive,
  ).length;
}

export function wouldRemoveLastActiveSuperadmin(
  users: { id: string; role: UserRole; isActive: boolean }[],
  targetUserId: string,
  newIsActive: boolean,
): boolean {
  if (newIsActive) {
    return false;
  }

  const target = users.find((u) => u.id === targetUserId);
  if (!target || target.role !== ROLES.SUPERADMIN || !target.isActive) {
    return false;
  }

  return countActiveSuperAdminsInList(users) <= 1;
}

export type ActiveStatusChangeInput = {
  actorId: string;
  actorCanManage: boolean;
  targetUserId: string;
  targetRole: UserRole;
  targetCurrentActive: boolean;
  newIsActive: boolean;
  activeSuperadminCount: number;
};

export type ActiveStatusChangeResult =
  | { ok: true }
  | { ok: false; error: string };

export function validateActiveStatusChange(
  input: ActiveStatusChangeInput,
): ActiveStatusChangeResult {
  if (!input.actorCanManage) {
    return {
      ok: false,
      error: "Solo un superadmin puede activar o desactivar usuarios.",
    };
  }

  if (input.targetCurrentActive === input.newIsActive) {
    return {
      ok: false,
      error: input.newIsActive
        ? "El usuario ya está activo."
        : "El usuario ya está desactivado.",
    };
  }

  if (
    !input.newIsActive &&
    isSelfActiveTarget(input.actorId, input.targetUserId)
  ) {
    return {
      ok: false,
      error: "No puedes desactivar tu propia cuenta.",
    };
  }

  if (
    !input.newIsActive &&
    input.targetRole === ROLES.SUPERADMIN &&
    input.targetCurrentActive &&
    input.activeSuperadminCount <= 1
  ) {
    return {
      ok: false,
      error: "Debe existir al menos un superadmin activo.",
    };
  }

  return { ok: true };
}

export function canDeactivateUser(actorCanManage: boolean): boolean {
  return actorCanManage;
}
