import {
  AppSidebarBranding,
  AppSidebarFallback,
} from "@/components/layout/app-sidebar-branding";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

function AppShellFallback() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <AppSidebarFallback />
      <div className="flex-1 flex items-center justify-center p-8">
        <p className="text-sm text-muted-foreground">Cargando…</p>
      </div>
    </div>
  );
}

async function AuthenticatedAppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect(ROUTES.LOGIN);
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <Suspense fallback={<AppSidebarFallback />}>
        <AppSidebarBranding />
      </Suspense>
      <div className="flex-1 flex flex-col">
        <header className="border-b border-border px-6 py-4">
          <Link
            href={ROUTES.HOME}
            className="text-sm text-muted-foreground hover:underline"
          >
            ← Volver al inicio
          </Link>
        </header>
        <main className="flex-1 p-6 md:p-8 max-w-4xl">{children}</main>
      </div>
    </div>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AppShellFallback />}>
      <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
    </Suspense>
  );
}
