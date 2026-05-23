/** Mensajes en español para errores de cambio de rol (app + RPC). */
export function mapRoleUpdateError(message: string): string {
  const lower = message.toLowerCase();

  if (
    lower.includes("cannot_change_own_role") ||
    lower.includes("cannot change own")
  ) {
    return "No puedes cambiar tu propio rol.";
  }

  if (lower.includes("last_superadmin")) {
    return "Debe existir al menos un superadmin.";
  }

  if (lower.includes("not_allowed") || lower.includes("42501")) {
    return "No tienes permiso para cambiar roles.";
  }

  if (lower.includes("invalid_role")) {
    return "El rol seleccionado no es válido.";
  }

  if (lower.includes("user_not_found") || lower.includes("p0002")) {
    return "Usuario no encontrado.";
  }

  if (lower.includes("ya tiene ese rol")) {
    return message;
  }

  return message || "No se pudo actualizar el rol.";
}
