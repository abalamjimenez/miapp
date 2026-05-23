export function mapActiveStatusUpdateError(message: string): string {
  const lower = message.toLowerCase();

  if (
    lower.includes("cannot_deactivate_self") ||
    lower.includes("cannot deactivate self")
  ) {
    return "No puedes desactivar tu propia cuenta.";
  }

  if (lower.includes("last_active_superadmin")) {
    return "Debe existir al menos un superadmin activo.";
  }

  if (lower.includes("not_allowed") || lower.includes("42501")) {
    return "No tienes permiso para cambiar el estado de la cuenta.";
  }

  if (lower.includes("user_not_found")) {
    return "Usuario no encontrado.";
  }

  if (lower.includes("ya está")) {
    return message;
  }

  return message || "No se pudo actualizar el estado de la cuenta.";
}
