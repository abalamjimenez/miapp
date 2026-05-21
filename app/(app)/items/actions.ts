"use server";

import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/routes";
import { ITEM_STATUSES, type ItemStatus } from "@/types/item";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ItemActionState = {
  success?: boolean;
  error?: string;
};

async function getAuthenticatedUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  return typeof data.claims.sub === "string" ? data.claims.sub : null;
}

function parseStatus(value: FormDataEntryValue | null): ItemStatus {
  const status = typeof value === "string" ? value : "active";
  return ITEM_STATUSES.includes(status as ItemStatus)
    ? (status as ItemStatus)
    : "active";
}

export async function createItem(
  _prevState: ItemActionState,
  formData: FormData,
): Promise<ItemActionState> {
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    return { error: "Debes iniciar sesión." };
  }

  const titleRaw = formData.get("title");
  const title = typeof titleRaw === "string" ? titleRaw.trim() : "";

  if (!title) {
    return { error: "El título es obligatorio." };
  }

  const descriptionRaw = formData.get("description");
  const description =
    typeof descriptionRaw === "string" ? descriptionRaw.trim() || null : null;
  const status = parseStatus(formData.get("status"));

  const supabase = await createClient();

  const { error } = await supabase.from("items").insert({
    user_id: userId,
    title,
    description,
    status,
  });

  if (error) {
    return { error: error.message || "No se pudo crear el item." };
  }

  revalidatePath(ROUTES.ITEMS);
  return { success: true };
}

export async function updateItem(
  _prevState: ItemActionState,
  formData: FormData,
): Promise<ItemActionState> {
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    return { error: "Debes iniciar sesión." };
  }

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" ? idRaw.trim() : "";

  if (!id) {
    return { error: "Item no válido." };
  }

  const titleRaw = formData.get("title");
  const title = typeof titleRaw === "string" ? titleRaw.trim() : "";

  if (!title) {
    return { error: "El título es obligatorio." };
  }

  const descriptionRaw = formData.get("description");
  const description =
    typeof descriptionRaw === "string" ? descriptionRaw.trim() || null : null;
  const status = parseStatus(formData.get("status"));

  const supabase = await createClient();

  const { error } = await supabase
    .from("items")
    .update({ title, description, status })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    return { error: error.message || "No se pudo actualizar el item." };
  }

  revalidatePath(ROUTES.ITEMS);
  return { success: true };
}

export async function deleteItem(formData: FormData): Promise<void> {
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    redirect(ROUTES.LOGIN);
  }

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" ? idRaw.trim() : "";

  if (!id) {
    return;
  }

  const supabase = await createClient();

  await supabase.from("items").delete().eq("id", id).eq("user_id", userId);

  revalidatePath(ROUTES.ITEMS);
}
