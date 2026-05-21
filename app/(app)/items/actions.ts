"use server";

import { createClient } from "@/lib/supabase/server";
import { ROUTES, routes } from "@/lib/routes";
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

function parseOptionalPrice(
  value: FormDataEntryValue | null,
): { ok: true; value: number | null } | { ok: false; error: string } {
  if (value === null) {
    return { ok: true, value: null };
  }

  const raw = typeof value === "string" ? value.trim() : "";

  if (!raw) {
    return { ok: true, value: null };
  }

  const price = Number(raw);

  if (!Number.isFinite(price)) {
    return { ok: false, error: "El precio no es válido." };
  }

  if (price < 0) {
    return { ok: false, error: "El precio debe ser mayor o igual a 0." };
  }

  return { ok: true, value: price };
}

function parseOptionalDurationMinutes(
  value: FormDataEntryValue | null,
): { ok: true; value: number | null } | { ok: false; error: string } {
  if (value === null) {
    return { ok: true, value: null };
  }

  const raw = typeof value === "string" ? value.trim() : "";

  if (!raw) {
    return { ok: true, value: null };
  }

  const duration = Number(raw);

  if (!Number.isFinite(duration) || !Number.isInteger(duration) || duration <= 0) {
    return {
      ok: false,
      error: "La duración debe ser un entero mayor que 0.",
    };
  }

  return { ok: true, value: duration };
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

  const priceResult = parseOptionalPrice(formData.get("price"));
  if (!priceResult.ok) {
    return { error: priceResult.error };
  }

  const durationResult = parseOptionalDurationMinutes(
    formData.get("duration_minutes"),
  );
  if (!durationResult.ok) {
    return { error: durationResult.error };
  }

  const supabase = await createClient();

  const { error } = await supabase.from("items").insert({
    user_id: userId,
    title,
    description,
    status,
    price: priceResult.value,
    duration_minutes: durationResult.value,
  });

  if (error) {
    return {
      error:
        error.message ||
        `No se pudo crear el ${routes.items.singularLabel.toLowerCase()}.`,
    };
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
    return { error: `${routes.items.singularLabel} no válido.` };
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

  const priceResult = parseOptionalPrice(formData.get("price"));
  if (!priceResult.ok) {
    return { error: priceResult.error };
  }

  const durationResult = parseOptionalDurationMinutes(
    formData.get("duration_minutes"),
  );
  if (!durationResult.ok) {
    return { error: durationResult.error };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("items")
    .update({
      title,
      description,
      status,
      price: priceResult.value,
      duration_minutes: durationResult.value,
    })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    return {
      error:
        error.message ||
        `No se pudo actualizar el ${routes.items.singularLabel.toLowerCase()}.`,
    };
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
