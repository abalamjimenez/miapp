import {
  AppPrivateLayout,
  AppPrivateLayoutFallback,
} from "@/components/layout/app-private-layout";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

function AppShellFallback() {
  return (
    <AppPrivateLayoutFallback>
      <div className="flex flex-1 items-center justify-center p-8">
        <p className="text-sm text-muted-foreground">Cargando…</p>
      </div>
    </AppPrivateLayoutFallback>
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
    <Suspense fallback={<AppShellFallback />}>
      <AppPrivateLayout>
        <header className="border-b border-border px-4 py-3 md:px-6 md:py-4">
          <Link
            href={ROUTES.HOME}
            className="text-sm text-muted-foreground hover:underline"
          >
            ← Volver al inicio
          </Link>
        </header>
        <main className="flex-1 p-6 md:p-8 max-w-4xl">{children}</main>
      </AppPrivateLayout>
    </Suspense>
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
