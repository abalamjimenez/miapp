/**
 * Tipos de campo soportados en formularios dinámicos.
 * TODO Fase futura: "image" | "relation" | field groups | conditional fields
 */
export type ModuleFieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "checkbox";

export type ModuleFieldOption = {
  label: string;
  value: string;
};

type ModuleFieldBase = {
  name: string;
  label: string;
  required: boolean;
  placeholder?: string;
  helperText?: string;
  /**
   * Si true, el valor se persiste en `public.items` vía Server Actions.
   * Si false, solo se muestra en UI hasta añadir columna SQL y actions.
   */
  persisted: boolean;
  /** Mostrar en el listado /items (tarjetas) */
  showInList: boolean;
};

type NumberFieldAttrs = {
  min?: number | string;
  step?: number | string;
};

export type ModuleFieldConfig =
  | (ModuleFieldBase & {
      type: "text" | "textarea";
    })
  | (ModuleFieldBase & {
      type: "number";
    } & NumberFieldAttrs)
  | (ModuleFieldBase & {
      type: "select";
      options: readonly ModuleFieldOption[];
    })
  | (ModuleFieldBase & {
      type: "checkbox";
    });

export function isSelectField(
  field: ModuleFieldConfig,
): field is ModuleFieldConfig & { type: "select"; options: readonly ModuleFieldOption[] } {
  return field.type === "select";
}

export function isNumberField(
  field: ModuleFieldConfig,
): field is ModuleFieldConfig & { type: "number" } & NumberFieldAttrs {
  return field.type === "number";
}
