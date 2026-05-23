import { mapCreateUserError } from "@/lib/users/create-user-errors";

export function mapResetPasswordError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("user not found") || lower.includes("not_found")) {
    return "Usuario no encontrado.";
  }

  return mapCreateUserError(message);
}
