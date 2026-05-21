import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DashboardCopy } from "@/lib/dashboard-runtime";
import { ROUTES } from "@/lib/routes";
import Link from "next/link";

type DashboardOverviewProps = {
  copy: DashboardCopy;
  email: string | null;
  itemsCount: number;
  activeItemsCount: number;
};

export function DashboardOverview({
  copy,
  email,
  itemsCount,
  activeItemsCount,
}: DashboardOverviewProps) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{copy.metrics.totalLabel}</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{itemsCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{copy.metrics.activeLabel}</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {activeItemsCount}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Acciones rápidas</CardTitle>
          <CardDescription>
            Gestiona tu módulo principal sin salir del panel.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild variant="default">
            <Link href={ROUTES.ITEMS}>{copy.actions.viewLabel}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={ROUTES.ITEMS}>{copy.actions.createLabel}</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href={ROUTES.PROFILE}>Ir a perfil</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
