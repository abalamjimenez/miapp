"use client";

import {
  AccentBadge,
  AccentButtonLink,
  AccentLink,
  useAccentColor,
} from "@/components/branding/brand-accent";
import { BrandLogo } from "@/components/branding/brand-logo";
import { useRuntimeSiteBranding } from "@/components/layout/site-branding-provider";
import { FadeIn } from "@/components/motion/fade-in";
import { StaggerItem, StaggerList } from "@/components/motion/stagger-list";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAccentMetricCardStyle } from "@/lib/accent-styles";
import type { DashboardCopy } from "@/lib/dashboard-runtime";
import {
  getDashboardAdminModuleLabels,
} from "@/lib/modules/build-runtime-navigation";
import {
  type DashboardModuleVisibility,
} from "@/lib/modules/module-visibility";
import type { AppModuleKey } from "@/types/app-module";
import { ROUTES } from "@/lib/routes";

type DashboardOverviewProps = {
  copy: DashboardCopy;
  email: string | null;
  itemsCount: number;
  activeItemsCount: number;
  moduleVisibility: DashboardModuleVisibility;
  resolvedEnabledModules: AppModuleKey[];
  itemsModuleLabel: string;
};

export function DashboardOverview({
  copy,
  email,
  itemsCount,
  activeItemsCount,
  moduleVisibility,
  resolvedEnabledModules,
  itemsModuleLabel,
}: DashboardOverviewProps) {
  const accentColor = useAccentColor();
  const branding = useRuntimeSiteBranding();
  const adminLinks = getDashboardAdminModuleLabels(
    resolvedEnabledModules,
    itemsModuleLabel,
  );

  return (
    <div className="flex flex-col gap-6">
      <FadeIn>
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <BrandLogo
                logoText={branding.logoText}
                appName={branding.appName}
                accentColor={branding.accentColor}
                logoImageUrl={branding.logoImageUrl}
                logoSize={branding.logoSize}
                variant="compact"
                href={null}
              />
              <AccentBadge variant="soft">{copy.pageTitle}</AccentBadge>
            </div>
            <CardTitle className="text-lg">Bienvenido</CardTitle>
            <CardDescription>{copy.welcomeHint}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>{copy.welcomeLead}</p>
            {email ? (
              <p>
                Has iniciado sesión como{" "}
                <span className="font-medium text-foreground">{email}</span>.
              </p>
            ) : null}
            <p>{copy.overviewText}</p>
          </CardContent>
        </Card>
      </FadeIn>

      {moduleVisibility.items ? (
        <StaggerList className="grid gap-4 sm:grid-cols-2 list-none p-0 m-0">
          <StaggerItem className="list-none">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>{copy.metrics.totalLabel}</CardDescription>
                <CardTitle className="text-3xl tabular-nums">
                  {itemsCount}
                </CardTitle>
              </CardHeader>
            </Card>
          </StaggerItem>
          <StaggerItem className="list-none">
            <Card style={getAccentMetricCardStyle(accentColor)}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardDescription>{copy.metrics.activeLabel}</CardDescription>
                  <AccentBadge variant="soft">Activo</AccentBadge>
                </div>
                <CardTitle className="text-3xl tabular-nums">
                  {activeItemsCount}
                </CardTitle>
              </CardHeader>
            </Card>
          </StaggerItem>
        </StaggerList>
      ) : null}

      {moduleVisibility.items ? (
        <FadeIn delay={0.12}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Acciones rápidas</CardTitle>
              <CardDescription>
                Gestiona tu módulo principal sin salir del panel.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <AccentButtonLink href={ROUTES.ITEMS}>
                {copy.actions.viewLabel}
              </AccentButtonLink>
              <AccentButtonLink href={ROUTES.ITEMS} variant="outline">
                {copy.actions.createLabel}
              </AccentButtonLink>
              <AccentLink href={ROUTES.PROFILE} variant="muted">
                Ir a perfil
              </AccentLink>
            </CardContent>
          </Card>
        </FadeIn>
      ) : null}

      {adminLinks.length > 0 ? (
        <FadeIn delay={0.16}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Administración</CardTitle>
              <CardDescription>
                Accesos rápidos a módulos admin activos.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {adminLinks.map((link) => (
                <AccentButtonLink
                  key={link.key}
                  href={link.href}
                  variant={link.key === "settings" ? "outline" : "solid"}
                >
                  {link.label}
                </AccentButtonLink>
              ))}
            </CardContent>
          </Card>
        </FadeIn>
      ) : null}
    </div>
  );
}
