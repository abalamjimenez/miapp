export const RESET_OWN_PASSWORD_MESSAGE =
  "Para cambiar tu propia contraseña usa la sección Seguridad de tu perfil.";

export function isSelfPasswordResetTarget(
  actorId: string,
  targetUserId: string,
): boolean {
  return actorId === targetUserId;
}
