import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ModuleFieldConfig } from "@/types/module-field";
import { isNumberField } from "@/types/module-field";

const textareaClassName =
  "flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

const selectClassName =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

type DynamicFieldInputProps = {
  field: ModuleFieldConfig;
  mode: "create" | "edit";
  itemId?: string;
  defaultValue?: string;
};

export function DynamicFieldInput({
  field,
  mode,
  itemId,
  defaultValue = "",
}: DynamicFieldInputProps) {
  const inputId = `${field.name}-${mode}-${itemId ?? "new"}`;
  const isDisabled = !field.persisted;
  const numberAttrs = isNumberField(field)
    ? {
        min: field.min !== undefined ? String(field.min) : undefined,
        step: field.step !== undefined ? String(field.step) : undefined,
      }
    : { min: undefined, step: undefined };

  return (
    <div className="grid gap-2">
      <Label htmlFor={inputId}>{field.label}</Label>

      {field.type === "textarea" ? (
        <textarea
          id={inputId}
          name={field.name}
          rows={3}
          required={field.required && field.persisted}
          defaultValue={defaultValue}
          placeholder={field.placeholder}
          className={textareaClassName}
          disabled={isDisabled}
          aria-disabled={isDisabled}
        />
      ) : null}

      {field.type === "select" ? (
        <select
          id={inputId}
          name={field.name}
          required={field.required && field.persisted}
          defaultValue={defaultValue || field.options[0]?.value}
          className={selectClassName}
          disabled={isDisabled}
          aria-disabled={isDisabled}
        >
          {field.placeholder ? (
            <option value="" disabled>
              {field.placeholder}
            </option>
          ) : null}
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : null}

      {field.type === "checkbox" ? (
        <div className="flex items-center gap-2">
          <Checkbox
            id={inputId}
            name={field.name}
            value="true"
            defaultChecked={defaultValue === "true"}
            disabled={isDisabled}
            aria-disabled={isDisabled}
          />
          {field.placeholder ? (
            <Label htmlFor={inputId} className="font-normal text-muted-foreground">
              {field.placeholder}
            </Label>
          ) : null}
        </div>
      ) : null}

      {field.type === "text" || field.type === "number" ? (
        <Input
          id={inputId}
          name={field.name}
          type={field.type === "number" ? "number" : "text"}
          required={field.required && field.persisted}
          defaultValue={defaultValue}
          placeholder={field.placeholder}
          min={numberAttrs.min}
          step={numberAttrs.step}
          disabled={isDisabled}
          aria-disabled={isDisabled}
        />
      ) : null}

      {field.helperText ? (
        <p className="text-xs text-muted-foreground">{field.helperText}</p>
      ) : null}
    </div>
  );
}
