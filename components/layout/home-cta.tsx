"use client";

import { AccentButtonLink } from "@/components/branding/brand-accent";
import { ROUTES } from "@/lib/routes";

type HomeCtaProps = {
  isAuthenticated: boolean;
  dashboardTitle: string;
};

export function HomeCta({ isAuthenticated, dashboardTitle }: HomeCtaProps) {
  if (isAuthenticated) {
    return (
      <AccentButtonLink
        href={ROUTES.DASHBOARD}
        className="min-w-[200px] h-11 px-8 text-base"
      >
        Ir a {dashboardTitle}
      </AccentButtonLink>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      <AccentButtonLink
        href={ROUTES.LOGIN}
        className="min-w-[160px] h-11 px-8 text-base"
      >
        Iniciar sesión
      </AccentButtonLink>
      <AccentButtonLink
        href={ROUTES.REGISTER}
        variant="outline"
        className="min-w-[160px] h-11 px-8 text-base"
      >
        Registrarme
      </AccentButtonLink>
    </div>
  );
}
