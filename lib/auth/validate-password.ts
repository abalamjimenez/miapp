export const PASSWORD_MIN_LENGTH = 8;

const HAS_LETTER = /[a-zA-ZáéíóúñÁÉÍÓÚÑ]/;
const HAS_NUMBER = /[0-9]/;

export type PasswordValidationResult =
  | { ok: true; password: string }
  | { ok: false; error: string };

export function validatePasswordPair(
  password: string,
  confirmPassword: string,
): PasswordValidationResult {
  if (!password) {
    return { ok: false, error: "La nueva contraseña es obligatoria." };
  }

  if (!confirmPassword) {
    return { ok: false, error: "Debes confirmar la nueva contraseña." };
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      error: `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
    };
  }

  if (!HAS_LETTER.test(password)) {
    return {
      ok: false,
      error: "La contraseña debe incluir al menos una letra.",
    };
  }

  if (!HAS_NUMBER.test(password)) {
    return {
      ok: false,
      error: "La contraseña debe incluir al menos un número.",
    };
  }

  if (password !== confirmPassword) {
    return {
      ok: false,
      error: "La contraseña y la confirmación no coinciden.",
    };
  }

  return { ok: true, password };
}

export function parsePasswordChangeForm(
  formData: FormData,
): PasswordValidationResult {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");
  return validatePasswordPair(password, confirmPassword);
}

/** Contraseña temporal única (alta admin, reset superadmin). */
export function validateTemporaryPassword(
  password: string,
): PasswordValidationResult {
  if (!password) {
    return { ok: false, error: "La contraseña temporal es obligatoria." };
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      error: `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
    };
  }

  if (!HAS_LETTER.test(password)) {
    return {
      ok: false,
      error: "La contraseña debe incluir al menos una letra.",
    };
  }

  if (!HAS_NUMBER.test(password)) {
    return {
      ok: false,
      error: "La contraseña debe incluir al menos un número.",
    };
  }

  return { ok: true, password };
}

export function parseTemporaryPasswordFromForm(
  formData: FormData,
  fieldName = "new_temporary_password",
): PasswordValidationResult {
  const password = String(formData.get(fieldName) ?? "");
  return validateTemporaryPassword(password);
}
