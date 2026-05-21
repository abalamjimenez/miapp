import { PageHeader } from "@/components/shared/page-header";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

function DashboardFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-48 rounded bg-muted" />
      <div className="h-4 w-full max-w-md rounded bg-muted" />
      <div className="h-24 rounded-lg border bg-muted/50" />
    </div>
  );
}

async function DashboardContent() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const email = typeof claims?.email === "string" ? claims.email : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={site.dashboardTitle}
        description={
          email
            ? `Bienvenido a tu área privada. Has iniciado sesión como ${email}.`
            : "Bienvenido a tu área privada."
        }
      />

      <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
        <p className="text-sm text-muted-foreground">
          Desde aquí podrás acceder a las secciones principales de{" "}
          {site.appName}. Usa el menú lateral para ir a tu perfil o cerrar
          sesión.
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}
