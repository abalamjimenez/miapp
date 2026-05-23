import "server-only";

import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { isAdminRole } from "@/types/roles";

/** Validación para route handlers admin (401/403 en lugar de redirect). */
export async function requireAdminForExport(): Promise<
  | { ok: true; profile: NonNullable<Awaited<ReturnType<typeof getCurrentProfile>>> }
  | { ok: false; response: Response }
> {
  const profile = await getCurrentProfile();

  if (!profile) {
    return {
      ok: false,
      response: new Response("Debes iniciar sesión.", { status: 401 }),
    };
  }

  if (!profile.is_active) {
    return {
      ok: false,
      response: new Response("Cuenta desactivada.", { status: 403 }),
    };
  }

  if (profile.must_change_password) {
    return {
      ok: false,
      response: new Response(
        "Debes cambiar tu contraseña temporal antes de exportar.",
        { status: 403 },
      ),
    };
  }

  if (!isAdminRole(profile.role)) {
    return {
      ok: false,
      response: new Response("No tienes permiso para exportar.", { status: 403 }),
    };
  }

  return { ok: true, profile };
}
