"use client";

import { deleteItem } from "@/app/(app)/items/actions";
import { ItemForm } from "@/components/items/item-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Item } from "@/types/item";
import { useState } from "react";

type ItemsListProps = {
  items: Item[];
};

export function ItemsList({ items }: ItemsListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No tienes items todavía. Crea el primero con el formulario de arriba.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((item) =>
        editingId === item.id ? (
          <ItemForm
            key={item.id}
            mode="edit"
            item={item}
            onCancelEdit={() => setEditingId(null)}
          />
        ) : (
          <Card key={item.id}>
            <CardHeader className="pb-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <CardDescription className="capitalize mt-1">
                    {item.status}
                  </CardDescription>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingId(item.id)}
                  >
                    Editar
                  </Button>
                  <form action={deleteItem}>
                    <input type="hidden" name="id" value={item.id} />
                    <Button type="submit" variant="destructive" size="sm">
                      Eliminar
                    </Button>
                  </form>
                </div>
              </div>
            </CardHeader>
            {item.description ? (
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {item.description}
                </p>
              </CardContent>
            ) : null}
          </Card>
        ),
      )}
    </div>
  );
}
