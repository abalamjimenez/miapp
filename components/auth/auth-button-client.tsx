"use client";

import { AccentButtonLink } from "@/components/branding/brand-accent";
import { LogoutButton } from "@/components/auth/logout-button";
import { ROUTES } from "@/lib/routes";

type AuthButtonClientProps = {
  email?: string;
  allowPublicRegistration?: boolean;
};

export function AuthButtonClient({
  email,
  allowPublicRegistration = true,
}: AuthButtonClientProps) {
  if (email) {
    return (
      <div className="flex items-center gap-4">
        <span className="hidden sm:inline text-muted-foreground">{email}</span>
        <LogoutButton />
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <AccentButtonLink href={ROUTES.LOGIN} variant="outline" className="h-8 px-3 text-xs">
        Iniciar sesión
      </AccentButtonLink>
      {allowPublicRegistration ? (
        <AccentButtonLink href={ROUTES.REGISTER} className="h-8 px-3 text-xs">
          Registrarme
        </AccentButtonLink>
      ) : null}
    </div>
  );
}
