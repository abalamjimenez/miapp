"use client";

import { deleteItem } from "@/app/(app)/items/actions";
import { AccentBadge, AccentButton } from "@/components/branding/brand-accent";
import { ItemForm } from "@/components/items/item-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatItemFieldDisplayValue,
  getItemFieldValue,
} from "@/lib/item-field-utils";
import type { ItemsModuleConfig } from "@/types/business";
import type { Item } from "@/types/item";
import type { ModuleFieldConfig } from "@/types/module-field";
import { useMemo, useState } from "react";

type ItemsListProps = {
  items: Item[];
  itemsModule: ItemsModuleConfig;
  moduleFields: ModuleFieldConfig[];
};

function ItemCardDetails({
  item,
  detailFields,
}: {
  item: Item;
  detailFields: ModuleFieldConfig[];
}) {
  const rows = detailFields
    .map((field) => {
      const rawValue = getItemFieldValue(item, field.name);
      const value = formatItemFieldDisplayValue(field, rawValue, {
        forList: true,
      });
      if (!value) return null;
      return { field, value, rawValue };
    })
    .filter(Boolean) as {
    field: ModuleFieldConfig;
    value: string;
    rawValue: unknown;
  }[];

  if (rows.length === 0) {
    return null;
  }

  return (
    <CardContent className="space-y-3">
      {rows.map(({ field, value, rawValue }) => (
        <div key={field.name}>
          <p className="text-xs font-medium text-muted-foreground">
            {field.label}
          </p>
          {field.name === "status" && rawValue === "active" ? (
            <AccentBadge variant="soft" className="mt-1">
              {value}
            </AccentBadge>
          ) : (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {value}
            </p>
          )}
        </div>
      ))}
    </CardContent>
  );
}

export function ItemsList({
  items,
  itemsModule: m,
  moduleFields,
}: ItemsListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const { listFields, titleField, detailFields } = useMemo(() => {
    const list = moduleFields.filter((field) => field.showInList);
    const title =
      list.find((field) => field.name === "title") ?? list[0];
    const details = list.filter(
      (field) => field.name !== title?.name && field.persisted,
    );
    return {
      listFields: list,
      titleField: title,
      detailFields: details,
    };
  }, [moduleFields]);

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center space-y-2">
          <p className="text-sm font-medium">{m.emptyTitle}</p>
          <p className="text-sm text-muted-foreground">{m.emptyDescription}</p>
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
            itemsModule={m}
            moduleFields={moduleFields}
            onCancelEdit={() => setEditingId(null)}
          />
        ) : (
          <Card key={item.id}>
            <CardHeader className="pb-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle className="text-lg">
                    {getItemFieldValue(item, titleField?.name ?? "title") ||
                      item.title}
                  </CardTitle>
                </div>
                <div className="flex gap-2 shrink-0">
                  <AccentButton
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={() => setEditingId(item.id)}
                  >
                    {m.actions.edit}
                  </AccentButton>
                  <form action={deleteItem}>
                    <input type="hidden" name="id" value={item.id} />
                    <Button type="submit" variant="destructive" size="sm">
                      {m.actions.delete}
                    </Button>
                  </form>
                </div>
              </div>
            </CardHeader>
            <ItemCardDetails item={item} detailFields={detailFields} />
          </Card>
        ),
      )}
    </div>
  );
}
