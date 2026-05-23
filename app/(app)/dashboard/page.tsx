import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { PageHeader } from "@/components/shared/page-header";
import { buildDashboardCopyFromRuntime } from "@/lib/dashboard-runtime";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { getDashboardModuleVisibility } from "@/lib/modules/module-visibility";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

function DashboardFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-48 rounded bg-muted" />
      <div className="h-4 w-full max-w-md rounded bg-muted" />
      <div className="h-32 rounded-lg border bg-muted/50" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-24 rounded-lg border bg-muted/50" />
        <div className="h-24 rounded-lg border bg-muted/50" />
      </div>
    </div>
  );
}

async function DashboardContent() {
  const [supabase, branding, runtime] = await Promise.all([
    createClient(),
    getRuntimeSiteBranding(),
    getRuntimeBusinessState(),
  ]);

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    redirect(ROUTES.LOGIN);
  }

  const userId =
    typeof claimsData.claims.sub === "string" ? claimsData.claims.sub : null;

  if (!userId) {
    redirect(ROUTES.LOGIN);
  }

  const email =
    typeof claimsData.claims.email === "string"
      ? claimsData.claims.email
      : null;

  const { data: itemsData } = await supabase
    .from("items")
    .select("status")
    .eq("user_id", userId);

  const items = itemsData ?? [];
  const itemsCount = items.length;
  const activeItemsCount = items.filter((row) => row.status === "active").length;

  const copy = buildDashboardCopyFromRuntime(branding, runtime);
  const moduleVisibility = getDashboardModuleVisibility(
    runtime.resolvedEnabledModules,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={copy.pageTitle}
        description={copy.pageDescription}
      />

      <DashboardOverview
        copy={copy}
        email={email}
        itemsCount={itemsCount}
        activeItemsCount={activeItemsCount}
        moduleVisibility={moduleVisibility}
        resolvedEnabledModules={runtime.resolvedEnabledModules}
        itemsModuleLabel={runtime.itemsModule.label}
      />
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
