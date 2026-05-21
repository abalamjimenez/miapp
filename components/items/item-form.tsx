"use client";

import {
  createItem,
  updateItem,
  type ItemActionState,
} from "@/app/(app)/items/actions";
import { AccentButton } from "@/components/branding/brand-accent";
import { DynamicFieldInput } from "@/components/items/dynamic-field-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getItemFieldDefaultValue } from "@/lib/item-field-utils";
import type { ItemsModuleConfig } from "@/types/business";
import type { Item } from "@/types/item";
import type { ModuleFieldConfig } from "@/types/module-field";
import { useActionState, useEffect, useState } from "react";

const initialState: ItemActionState = {};

type ItemFormProps = {
  mode: "create" | "edit";
  itemsModule: ItemsModuleConfig;
  moduleFields: ModuleFieldConfig[];
  item?: Item;
  onCancelEdit?: () => void;
};

export function ItemForm({
  mode,
  itemsModule: m,
  moduleFields: fields,
  item,
  onCancelEdit,
}: ItemFormProps) {
  const action = mode === "create" ? createItem : updateItem;
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    if (state.success && mode === "create") {
      setResetKey((k) => k + 1);
    }
    if (state.success && mode === "edit" && onCancelEdit) {
      onCancelEdit();
    }
  }, [state.success, mode, onCancelEdit]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === "create" ? m.createLabel : m.editLabel}
        </CardTitle>
        <CardDescription>
          {mode === "create" ? m.feedback.createHint : m.feedback.editHint}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          key={mode === "create" ? resetKey : item?.id}
          action={formAction}
          className="flex flex-col gap-4"
        >
          {mode === "edit" && item ? (
            <input type="hidden" name="id" value={item.id} />
          ) : null}

          {fields.map((field) => (
            <DynamicFieldInput
              key={field.name}
              field={field}
              mode={mode}
              itemId={item?.id}
              defaultValue={getItemFieldDefaultValue(item, field)}
            />
          ))}

          {state.error ? (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          ) : null}
          {state.success ? (
            <p className="text-sm text-green-600 dark:text-green-500" role="status">
              {mode === "create" ? m.feedback.created : m.feedback.updated}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <AccentButton type="submit" disabled={isPending}>
              {isPending
                ? "Guardando…"
                : mode === "create"
                  ? m.actions.create
                  : m.actions.update}
            </AccentButton>
            {mode === "edit" && onCancelEdit ? (
              <AccentButton
                type="button"
                variant="outline"
                onClick={onCancelEdit}
              >
                Cancelar
              </AccentButton>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
