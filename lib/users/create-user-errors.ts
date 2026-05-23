export function mapCreateUserError(message: string): string {
  const lower = message.toLowerCase();

  if (
    lower.includes("already been registered") ||
    lower.includes("already registered") ||
    lower.includes("user already exists") ||
    lower.includes("duplicate")
  ) {
    return "Ya existe un usuario con ese email.";
  }

  if (lower.includes("invalid email")) {
    return "El email no es válido.";
  }

  if (
    lower.includes("password") &&
    (lower.includes("weak") || lower.includes("short") || lower.includes("least"))
  ) {
    return "La contraseña no cumple los requisitos de Supabase.";
  }

  if (lower.includes("service_role") || lower.includes("admin credentials")) {
    return "Configuración de servidor incompleta (SUPABASE_SERVICE_ROLE_KEY).";
  }

  return message || "No se pudo crear el usuario.";
}
