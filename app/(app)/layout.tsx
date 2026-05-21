import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

function AppShellFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <p className="text-sm text-muted-foreground">Cargando…</p>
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
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r border-border bg-muted/30">
        <div className="flex flex-col gap-1 p-4 md:min-h-screen">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Área privada
          </p>
          <nav className="flex flex-col gap-1">
            <Link
              href="/dashboard"
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              Dashboard
            </Link>
            <Link
              href="/perfil"
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              Perfil
            </Link>
          </nav>
          <div className="mt-auto pt-4 px-3">
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="border-b border-border px-6 py-4">
          <Link
            href="/"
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
