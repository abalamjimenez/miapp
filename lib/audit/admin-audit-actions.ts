/** Acciones registradas en `admin_audit_logs` (Fase 10E). */
export const ADMIN_AUDIT_ACTIONS = {
  USER_CREATED: "user.created",
  USER_ROLE_CHANGED: "user.role_changed",
  USER_ACTIVATED: "user.activated",
  USER_DEACTIVATED: "user.deactivated",
  USER_PASSWORD_RESET: "user.password_reset",
  SETTINGS_UPDATED: "settings.updated",
  SETTINGS_RESET: "settings.reset",
  USERS_EXPORTED: "users.exported",
  AUDIT_EXPORTED: "audit.exported",
} as const;

export type AdminAuditAction =
  (typeof ADMIN_AUDIT_ACTIONS)[keyof typeof ADMIN_AUDIT_ACTIONS];

export const ADMIN_AUDIT_ACTION_LABELS: Record<AdminAuditAction, string> = {
  [ADMIN_AUDIT_ACTIONS.USER_CREATED]: "Usuario creado",
  [ADMIN_AUDIT_ACTIONS.USER_ROLE_CHANGED]: "Rol cambiado",
  [ADMIN_AUDIT_ACTIONS.USER_ACTIVATED]: "Usuario activado",
  [ADMIN_AUDIT_ACTIONS.USER_DEACTIVATED]: "Usuario desactivado",
  [ADMIN_AUDIT_ACTIONS.USER_PASSWORD_RESET]: "Contraseña temporal asignada",
  [ADMIN_AUDIT_ACTIONS.SETTINGS_UPDATED]: "Configuración actualizada",
  [ADMIN_AUDIT_ACTIONS.SETTINGS_RESET]: "Configuración restaurada",
  [ADMIN_AUDIT_ACTIONS.USERS_EXPORTED]: "Usuarios exportados (CSV)",
  [ADMIN_AUDIT_ACTIONS.AUDIT_EXPORTED]: "Auditoría exportada (CSV)",
};

export function getAdminAuditActionLabel(action: string): string {
  return (
    ADMIN_AUDIT_ACTION_LABELS[action as AdminAuditAction] ??
    action.replace(/\./g, " · ")
  );
}
