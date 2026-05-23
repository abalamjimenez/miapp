import { ItemForm } from "@/components/items/item-form";
import { ItemsList } from "@/components/items/items-list";
import { PageHeader } from "@/components/shared/page-header";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { requireEnabledModule } from "@/lib/modules/module-guards";
import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/routes";
import type { Item } from "@/types/item";
import { redirect } from "next/navigation";
import { Suspense } from "react";

function ItemsFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-32 rounded bg-muted" />
      <div className="h-48 rounded-lg border bg-muted/50" />
      <div className="h-32 rounded-lg border bg-muted/50" />
    </div>
  );
}

async function ItemsContent() {
  const [supabase, runtime] = await Promise.all([
    createClient(),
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

  await requireEnabledModule("items");

  const { data: itemsData, error: itemsError } = await supabase
    .from("items")
    .select(
      "id, user_id, title, description, price, duration_minutes, status, created_at, updated_at",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (itemsError) {
    console.error("Error loading items:", itemsError.message);
  }

  const items = (itemsData ?? []) as Item[];
  const itemsModule = runtime.itemsModule;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={itemsModule.label}
        description={itemsModule.description}
      />

      <ItemForm
        mode="create"
        itemsModule={itemsModule}
        moduleFields={runtime.moduleFields}
      />

      <div>
        <h2 className="text-lg font-semibold mb-4">{itemsModule.tableTitle}</h2>
        <ItemsList
          items={items}
          itemsModule={itemsModule}
          moduleFields={runtime.moduleFields}
        />
      </div>
    </div>
  );
}

export default function ItemsPage() {
  return (
    <Suspense fallback={<ItemsFallback />}>
      <ItemsContent />
    </Suspense>
  );
}
