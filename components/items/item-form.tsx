"use client";

import {
  createItem,
  updateItem,
  type ItemActionState,
} from "@/app/(app)/items/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ITEM_STATUSES, type Item } from "@/types/item";
import { useActionState, useEffect, useState } from "react";

const initialState: ItemActionState = {};

type ItemFormProps = {
  mode: "create" | "edit";
  item?: Item;
  onCancelEdit?: () => void;
};

export function ItemForm({ mode, item, onCancelEdit }: ItemFormProps) {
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
        <CardTitle>{mode === "create" ? "Nuevo item" : "Editar item"}</CardTitle>
        <CardDescription>
          {mode === "create"
            ? "Añade un registro de ejemplo. Más adelante renombrarás esto a productos, eventos, etc."
            : "Modifica título, descripción o estado."}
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

          <div className="grid gap-2">
            <Label htmlFor={`title-${mode}-${item?.id ?? "new"}`}>Título</Label>
            <Input
              id={`title-${mode}-${item?.id ?? "new"}`}
              name="title"
              required
              defaultValue={item?.title ?? ""}
              placeholder="Título del item"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor={`description-${mode}-${item?.id ?? "new"}`}>
              Descripción
            </Label>
            <textarea
              id={`description-${mode}-${item?.id ?? "new"}`}
              name="description"
              rows={3}
              defaultValue={item?.description ?? ""}
              placeholder="Descripción opcional"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor={`status-${mode}-${item?.id ?? "new"}`}>Estado</Label>
            <select
              id={`status-${mode}-${item?.id ?? "new"}`}
              name="status"
              defaultValue={item?.status ?? "active"}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {ITEM_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {state.error ? (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          ) : null}
          {state.success ? (
            <p className="text-sm text-green-600 dark:text-green-500" role="status">
              {mode === "create"
                ? "Item creado correctamente."
                : "Item actualizado correctamente."}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending
                ? "Guardando…"
                : mode === "create"
                  ? "Crear item"
                  : "Guardar cambios"}
            </Button>
            {mode === "edit" && onCancelEdit ? (
              <Button type="button" variant="outline" onClick={onCancelEdit}>
                Cancelar
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
