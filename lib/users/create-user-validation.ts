import { isAssignableRole, type AssignableRole } from "@/lib/users/role-rules";
import { TEMP_PASSWORD_MIN_LENGTH } from "@/lib/users/generate-temporary-password";

export type CreateUserInput = {
  email: string;
  password: string;
  role: AssignableRole;
  isActive: boolean;
};

export type CreateUserValidationResult =
  | { ok: true; data: CreateUserInput }
  | { ok: false; error: string };

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function parseActiveFormValue(
  value: FormDataEntryValue | null,
): boolean | null {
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

export function validateCreateUserForm(
  formData: FormData,
): CreateUserValidationResult {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const roleRaw = String(formData.get("role") ?? "").trim();
  const isActive = parseActiveFormValue(formData.get("is_active"));

  if (!email) {
    return { ok: false, error: "El email es obligatorio." };
  }

  if (!isValidEmail(email)) {
    return { ok: false, error: "El email no es válido." };
  }

  if (!password || password.length < TEMP_PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      error: `La contraseña temporal debe tener al menos ${TEMP_PASSWORD_MIN_LENGTH} caracteres.`,
    };
  }

  if (!isAssignableRole(roleRaw)) {
    return { ok: false, error: "El rol inicial no es válido." };
  }

  if (isActive === null) {
    return { ok: false, error: "Indica si el usuario estará activo." };
  }

  return {
    ok: true,
    data: {
      email,
      password,
      role: roleRaw,
      isActive,
    },
  };
}
