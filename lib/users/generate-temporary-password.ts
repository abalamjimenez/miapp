const TEMP_PASSWORD_CHARS =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";

const MIN_TEMP_PASSWORD_LENGTH = 8;
const DEFAULT_TEMP_PASSWORD_LENGTH = 14;

/** Genera password temporal (cliente o servidor). No persistir en DB. */
export function generateTemporaryPassword(
  length: number = DEFAULT_TEMP_PASSWORD_LENGTH,
): string {
  const safeLength = Math.max(length, MIN_TEMP_PASSWORD_LENGTH);
  const bytes = new Uint8Array(safeLength);

  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < safeLength; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  return Array.from(bytes, (byte) => {
    return TEMP_PASSWORD_CHARS[byte % TEMP_PASSWORD_CHARS.length];
  }).join("");
}

export const TEMP_PASSWORD_MIN_LENGTH = MIN_TEMP_PASSWORD_LENGTH;
