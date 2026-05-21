import type { Item } from "@/types/item";
import type { ModuleFieldConfig } from "@/types/module-field";
import { isSelectField } from "@/types/module-field";

/** Columnas de `public.items` gestionadas por Server Actions */
export const PERSISTED_ITEM_KEYS = [
  "title",
  "description",
  "price",
  "duration_minutes",
  "status",
] as const;

export type PersistedItemKey = (typeof PERSISTED_ITEM_KEYS)[number];

export function isPersistedItemKey(name: string): name is PersistedItemKey {
  return (PERSISTED_ITEM_KEYS as readonly string[]).includes(name);
}

export function getItemFieldValue(
  item: Item | undefined,
  fieldName: string,
): string {
  if (!item || !isPersistedItemKey(fieldName)) {
    return "";
  }

  const value = item[fieldName];

  if (value === null || value === undefined) {
    return "";
  }

  return String(value);
}

export function getItemFieldDefaultValue(
  item: Item | undefined,
  field: ModuleFieldConfig,
): string {
  const value = getItemFieldValue(item, field.name);

  if (value) {
    return value;
  }

  if (field.type === "select" && field.name === "status") {
    return "active";
  }

  return "";
}

type FormatItemFieldOptions = {
  /** En listado: precio y duración muestran "—" si están vacíos */
  forList?: boolean;
};

export function formatItemFieldDisplayValue(
  field: ModuleFieldConfig,
  rawValue: string,
  options?: FormatItemFieldOptions,
): string {
  if (!rawValue) {
    if (
      options?.forList &&
      (field.name === "price" ||
        field.name === "duration_minutes" ||
        !field.persisted)
    ) {
      return "—";
    }
    return "";
  }

  if (field.name === "price") {
    const amount = Number(rawValue);
    if (!Number.isFinite(amount)) {
      return options?.forList ? "—" : "";
    }
    return `$${amount.toFixed(2)}`;
  }

  if (field.name === "duration_minutes") {
    const minutes = Number(rawValue);
    if (!Number.isFinite(minutes)) {
      return options?.forList ? "—" : "";
    }
    return `${Math.round(minutes)} min`;
  }

  if (isSelectField(field)) {
    return field.options.find((option) => option.value === rawValue)?.label ?? rawValue;
  }

  return rawValue;
}
