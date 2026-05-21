"use client";

import { Button } from "@/components/ui/button";
import {
  buildSaveConfirmMessage,
  BRANDING_FIELD_LABELS,
  IMPACT_LABELS,
  type ImportantSettingsChanges,
} from "@/lib/site-settings-important-changes";
import { BUSINESS_TYPE_LABELS } from "@/lib/site-settings-labels";
import { isBusinessPresetKey } from "@/lib/business-presets";
import { useEffect, useRef } from "react";

type SiteSettingsSaveConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  changes: ImportantSettingsChanges;
  onConfirm: () => void;
  isPending: boolean;
};

function businessTypeLabel(type: string) {
  return isBusinessPresetKey(type)
    ? `${BUSINESS_TYPE_LABELS[type]} (${type})`
    : type;
}

export function SiteSettingsSaveConfirmDialog({
  open,
  onOpenChange,
  changes,
  onConfirm,
  isPending,
}: SiteSettingsSaveConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="w-[calc(100%-2rem)] max-w-lg rounded-xl border bg-background p-0 shadow-lg backdrop:bg-black/50 open:animate-in"
      onClose={() => onOpenChange(false)}
      onCancel={(e) => {
        e.preventDefault();
        onOpenChange(false);
      }}
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Confirmar cambios</h2>
          <p className="text-sm text-muted-foreground">
            {buildSaveConfirmMessage(changes)}
          </p>
        </div>

        {changes.businessTypeChanged ? (
          <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
            <span className="text-muted-foreground">Tipo de negocio: </span>
            <span>{businessTypeLabel(changes.previousBusinessType)}</span>
            <span className="mx-2 text-muted-foreground">→</span>
            <span className="font-medium">
              {businessTypeLabel(changes.nextBusinessType)}
            </span>
          </div>
        ) : null}

        {changes.brandingChanged ? (
          <div className="text-sm space-y-1">
            <p className="text-muted-foreground">Branding modificado:</p>
            <ul className="list-disc pl-5">
              {changes.changedBrandingFields.map((field) => (
                <li key={field}>{BRANDING_FIELD_LABELS[field]}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="text-sm space-y-1">
          <p className="font-medium">Impacto estimado:</p>
          <ul className="list-disc pl-5 text-muted-foreground">
            {changes.impacts.map((impact) => (
              <li key={impact}>{IMPACT_LABELS[impact]}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button type="button" disabled={isPending} onClick={onConfirm}>
            {isPending ? "Guardando…" : "Continuar y guardar"}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
