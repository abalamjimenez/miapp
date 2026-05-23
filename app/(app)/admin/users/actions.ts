"use server";

import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { canManageUsers } from "@/lib/auth/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/audit/admin-audit-actions";
import { createAdminAuditLog } from "@/lib/audit/admin-audit-log";
import { parseTemporaryPasswordFromForm } from "@/lib/auth/validate-password";
import { createUserWithAdminApi } from "@/lib/users/create-user-admin";
import { validateCreateUserForm } from "@/lib/users/create-user-validation";
import {
  isSelfPasswordResetTarget,
  RESET_OWN_PASSWORD_MESSAGE,
} from "@/lib/users/reset-password-rules";
import { resetUserPasswordWithAdminApi } from "@/lib/users/reset-user-password-admin";
import { isSuperAdminRole } from "@/types/roles";
import { ROUTES } from "@/lib/routes";
import { countActiveSuperAdmins } from "@/lib/users/count-active-superadmins";
import { countSuperAdmins } from "@/lib/users/count-superadmins";
import { mapActiveStatusUpdateError } from "@/lib/users/active-status-errors";
import { validateActiveStatusChange } from "@/lib/users/active-status-rules";
import { listAdminUsers } from "@/lib/users/list-admin-users";
import { ensureEnabledModuleForAction } from "@/lib/modules/module-guards";
import { mapRoleUpdateError } from "@/lib/users/role-errors";
import {
  isAssignableRole,
  validateRoleChange,
} from "@/lib/users/role-rules";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type UpdateUserRoleState = {
  success?: boolean;
  error?: string;
  userId?: string;
};

async function guardUsersModuleDisabled():
  Promise<{ ok: true } | { ok: false; error: string }> {
  return ensureEnabledModuleForAction("users");
}

export async function updateUserRoleAction(
  _prevState: UpdateUserRoleState,
  formData: FormData,
): Promise<UpdateUserRoleState> {
  const moduleGuard = await guardUsersModuleDisabled();
  if (!moduleGuard.ok) {
    return { error: moduleGuard.error };
  }

  const actor = await getCurrentProfile();

  if (!actor) {
    return { error: "Debes iniciar sesión." };
  }

  if (!canManageUsers(actor.role)) {
    return { error: "Solo un superadmin puede cambiar roles." };
  }

  const targetUserId = String(formData.get("user_id") ?? "").trim();
  const newRoleRaw = String(formData.get("role") ?? "").trim();

  if (!targetUserId) {
    return { error: "Usuario no válido." };
  }

  if (!isAssignableRole(newRoleRaw)) {
    return { error: "El rol seleccionado no es válido." };
  }

  const { users } = await listAdminUsers();
  const target = users.find((u) => u.id === targetUserId);

  if (!target) {
    return { error: "Usuario no encontrado." };
  }

  const superadminCount = await countSuperAdmins();

  const validation = validateRoleChange({
    actorId: actor.id,
    actorCanManage: true,
    targetUserId,
    targetCurrentRole: target.role,
    newRole: newRoleRaw,
    superadminCount,
  });

  if (!validation.ok) {
    return { error: validation.error, userId: targetUserId };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_user_role", {
    target_user_id: targetUserId,
    new_role: newRoleRaw,
  });

  if (error) {
    return {
      error: mapRoleUpdateError(error.message),
      userId: targetUserId,
    };
  }

  revalidatePath(ROUTES.ADMIN_USERS);

  void createAdminAuditLog({
    action: ADMIN_AUDIT_ACTIONS.USER_ROLE_CHANGED,
    targetType: "user",
    targetId: targetUserId,
    targetEmail: target.email,
    metadata: {
      previous_role: target.role,
      new_role: newRoleRaw,
    },
  });

  return {
    success: true,
    userId: targetUserId,
  };
}

export type UpdateUserActiveStatusState = {
  success?: boolean;
  error?: string;
  userId?: string;
};

function parseActiveFormValue(value: FormDataEntryValue | null): boolean | null {
  if (value === null) {
    return null;
  }
  const raw = String(value).trim().toLowerCase();
  if (raw === "1" || raw === "true" || raw === "on") {
    return true;
  }
  if (raw === "0" || raw === "false" || raw === "off") {
    return false;
  }
  return null;
}

export async function updateUserActiveStatusAction(
  _prevState: UpdateUserActiveStatusState,
  formData: FormData,
): Promise<UpdateUserActiveStatusState> {
  const moduleGuard = await guardUsersModuleDisabled();
  if (!moduleGuard.ok) {
    return { error: moduleGuard.error };
  }

  const actor = await getCurrentProfile();

  if (!actor) {
    return { error: "Debes iniciar sesión." };
  }

  if (!canManageUsers(actor.role)) {
    return {
      error: "Solo un superadmin puede activar o desactivar usuarios.",
    };
  }

  const targetUserId = String(formData.get("user_id") ?? "").trim();
  const newIsActive = parseActiveFormValue(formData.get("is_active"));

  if (!targetUserId || newIsActive === null) {
    return { error: "Datos no válidos." };
  }

  const { users } = await listAdminUsers();
  const target = users.find((u) => u.id === targetUserId);

  if (!target) {
    return { error: "Usuario no encontrado." };
  }

  const activeSuperadminCount = await countActiveSuperAdmins();

  const validation = validateActiveStatusChange({
    actorId: actor.id,
    actorCanManage: true,
    targetUserId,
    targetRole: target.role,
    targetCurrentActive: target.isActive,
    newIsActive,
    activeSuperadminCount,
  });

  if (!validation.ok) {
    return { error: validation.error, userId: targetUserId };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_user_active_status", {
    target_user_id: targetUserId,
    new_is_active: newIsActive,
  });

  if (error) {
    return {
      error: mapActiveStatusUpdateError(error.message),
      userId: targetUserId,
    };
  }

  revalidatePath(ROUTES.ADMIN_USERS);

  void createAdminAuditLog({
    action: newIsActive
      ? ADMIN_AUDIT_ACTIONS.USER_ACTIVATED
      : ADMIN_AUDIT_ACTIONS.USER_DEACTIVATED,
    targetType: "user",
    targetId: targetUserId,
    targetEmail: target.email,
    metadata: {
      previous_is_active: target.isActive,
      new_is_active: newIsActive,
    },
  });

  return {
    success: true,
    userId: targetUserId,
  };
}

export type CreateUserWithTemporaryPasswordState = {
  success?: boolean;
  error?: string;
  createdEmail?: string;
};

export async function createUserWithTemporaryPasswordAction(
  _prevState: CreateUserWithTemporaryPasswordState,
  formData: FormData,
): Promise<CreateUserWithTemporaryPasswordState> {
  const moduleGuard = await guardUsersModuleDisabled();
  if (!moduleGuard.ok) {
    return { error: moduleGuard.error };
  }

  const actor = await getCurrentProfile();

  if (!actor) {
    return { error: "Debes iniciar sesión." };
  }

  if (!isSuperAdminRole(actor.role)) {
    return { error: "Solo un superadmin puede crear usuarios." };
  }

  const parsed = validateCreateUserForm(formData);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  try {
    const result = await createUserWithAdminApi(parsed.data);

    if (!result.ok) {
      return { error: result.error };
    }

    revalidatePath(ROUTES.ADMIN_USERS);

    void createAdminAuditLog({
      action: ADMIN_AUDIT_ACTIONS.USER_CREATED,
      targetType: "user",
      targetId: result.userId,
      targetEmail: result.email,
      metadata: {
        role: parsed.data.role,
        is_active: parsed.data.isActive,
        must_change_password: true,
      },
    });

    return {
      success: true,
      createdEmail: result.email,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo crear el usuario.";
    return { error: message };
  }
}

export type ResetUserPasswordState = {
  success?: boolean;
  error?: string;
  userId?: string;
};

export async function resetUserPasswordAction(
  _prevState: ResetUserPasswordState,
  formData: FormData,
): Promise<ResetUserPasswordState> {
  const moduleGuard = await guardUsersModuleDisabled();
  if (!moduleGuard.ok) {
    return { error: moduleGuard.error, userId: undefined };
  }

  const actor = await getCurrentProfile();

  if (!actor) {
    return { error: "Debes iniciar sesión." };
  }

  if (!isSuperAdminRole(actor.role)) {
    return { error: "Solo un superadmin puede asignar contraseñas temporales." };
  }

  const targetUserId = String(formData.get("user_id") ?? "").trim();

  if (!targetUserId) {
    return { error: "Usuario no válido." };
  }

  if (isSelfPasswordResetTarget(actor.id, targetUserId)) {
    return {
      error: RESET_OWN_PASSWORD_MESSAGE,
      userId: targetUserId,
    };
  }

  const { users } = await listAdminUsers();
  const target = users.find((u) => u.id === targetUserId);

  if (!target) {
    return { error: "Usuario no encontrado." };
  }

  const parsed = parseTemporaryPasswordFromForm(formData);
  if (!parsed.ok) {
    return { error: parsed.error, userId: targetUserId };
  }

  try {
    const result = await resetUserPasswordWithAdminApi(
      targetUserId,
      parsed.password,
    );

    if (!result.ok) {
      return { error: result.error, userId: targetUserId };
    }

    revalidatePath(ROUTES.ADMIN_USERS);

    void createAdminAuditLog({
      action: ADMIN_AUDIT_ACTIONS.USER_PASSWORD_RESET,
      targetType: "user",
      targetId: targetUserId,
      targetEmail: target.email,
      metadata: {
        must_change_password: true,
        password_logged: false,
      },
    });

    return {
      success: true,
      userId: targetUserId,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "No se pudo asignar la contraseña temporal.";
    return { error: message, userId: targetUserId };
  }
}
