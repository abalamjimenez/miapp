import { getBrandInitial } from "@/lib/brand-logo";

export function formatShortUserId(id: string): string {
  return id.replace(/-/g, "").slice(0, 8);
}

export function formatUserProvider(provider: string): string {
  const normalized = provider.trim().toLowerCase();
  if (!normalized || normalized === "email") {
    return "Email";
  }
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function getUserAvatarInitial(
  fullName: string | null,
  email: string | null,
): string {
  const fromName = fullName?.trim();
  if (fromName) {
    return getBrandInitial(fromName, fromName);
  }
  const fromEmail = email?.trim();
  if (fromEmail) {
    return getBrandInitial(fromEmail, fromEmail);
  }
  return "?";
}

export function formatUserDate(iso: string | null): string {
  if (!iso) {
    return "—";
  }
  try {
    return new Intl.DateTimeFormat("es", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
