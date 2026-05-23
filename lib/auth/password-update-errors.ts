export function mapPasswordUpdateError(message: string): string {
  const lower = message.toLowerCase();

  if (
    lower.includes("same password") ||
    lower.includes("should be different")
  ) {
    return "La nueva contraseña debe ser distinta de la actual.";
  }

  if (
    lower.includes("password") &&
    (lower.includes("weak") ||
      lower.includes("short") ||
      lower.includes("least") ||
      lower.includes("characters"))
  ) {
    return "La contraseña no cumple los requisitos de seguridad.";
  }

  if (lower.includes("session") || lower.includes("not authenticated")) {
    return "Tu sesión ha expirado. Vuelve a iniciar sesión.";
  }

  return message || "No se pudo actualizar la contraseña.";
}
