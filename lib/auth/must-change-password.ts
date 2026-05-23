import { ROUTES } from "@/lib/routes";
import type { CurrentProfile } from "@/lib/auth/get-current-profile";
import { redirect } from "next/navigation";

export const MUST_CHANGE_PASSWORD_PARAM = "must_change_password";

export const MUST_CHANGE_PASSWORD_MESSAGE =
  "Debes cambiar tu contraseña temporal antes de continuar.";

const AUTH_PREFIX = "/auth";

/** Rutas del área privada `(app)` que requieren sesión. */
export function isProtectedAppPath(pathname: string): boolean {
  if (!pathname || pathname.startsWith(AUTH_PREFIX)) {
    return false;
  }
  if (pathname === ROUTES.DASHBOARD) {
    return true;
  }
  if (pathname === ROUTES.PROFILE || pathname.startsWith(`${ROUTES.PROFILE}/`)) {
    return true;
  }
  if (pathname === ROUTES.ITEMS || pathname.startsWith(`${ROUTES.ITEMS}/`)) {
    return true;
  }
  if (pathname === ROUTES.ADMIN || pathname.startsWith(`${ROUTES.ADMIN}/`)) {
    return true;
  }
  if (pathname === "/protected" || pathname.startsWith("/protected/")) {
    return true;
  }
  return false;
}

export function isProfilePath(pathname: string): boolean {
  return (
    pathname === ROUTES.PROFILE || pathname.startsWith(`${ROUTES.PROFILE}/`)
  );
}

export function buildMustChangePasswordRedirectUrl(): string {
  return `${ROUTES.PROFILE}?reason=${MUST_CHANGE_PASSWORD_PARAM}`;
}

/**
 * Bloqueo server-side: solo `/perfil` si `must_change_password`.
 * Usar en layout con `x-pathname` del proxy o en helpers `requireFullAppAccess`.
 */
export function enforceMustChangePasswordGate(
  profile: CurrentProfile,
  pathname: string,
): void {
  if (!profile.must_change_password) {
    return;
  }

  if (!isProtectedAppPath(pathname)) {
    return;
  }

  if (isProfilePath(pathname)) {
    return;
  }

  redirect(buildMustChangePasswordRedirectUrl());
}
