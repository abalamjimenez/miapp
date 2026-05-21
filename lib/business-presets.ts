import type { BusinessPreset, BusinessPresetKey } from "@/types/business";
import type { ModuleFieldConfig } from "@/types/module-field";

export const DEFAULT_BUSINESS_TYPE: BusinessPresetKey = "beauty_salon";

const itemStatusField = {
  name: "status",
  label: "Estado",
  type: "select",
  required: true,
  placeholder: "Selecciona un estado",
  persisted: true,
  showInList: true,
  options: [
    { label: "Activo", value: "active" },
    { label: "Inactivo", value: "inactive" },
    { label: "Archivado", value: "archived" },
  ],
} as const satisfies ModuleFieldConfig;

const itemPriceField = (config: {
  label?: string;
  placeholder?: string;
} = {}) =>
  ({
    name: "price",
    label: config.label ?? "Precio",
    type: "number",
    required: false,
    placeholder: config.placeholder ?? "Ej. 350",
    persisted: true,
    showInList: true,
    min: 0,
    step: 0.01,
  }) as const satisfies ModuleFieldConfig;

/**
 * Configuración por tipo de negocio.
 * Se activa con `site.business.type` (ver `lib/business-config.ts`).
 */
export const businessPresets = {
  beauty_salon: {
    branding: {
      slogan: "Belleza, estilo y cuidado en un solo lugar",
      accentColor: "#ec4899",
    },
    modules: {
      items: {
        label: "Servicios",
        singularLabel: "Servicio",
        description: "Administra los servicios que ofrece tu negocio.",
        createHint:
          "Completa el formulario para registrar un nuevo servicio.",
        editHint: "Modifica título, descripción, precio, duración o estado.",
      },
    },
    fields: {
      items: [
        {
          name: "title",
          label: "Nombre del servicio",
          type: "text",
          required: true,
          placeholder: "Ej. Uñas acrílicas",
          persisted: true,
          showInList: true,
        },
        {
          name: "description",
          label: "Descripción",
          type: "textarea",
          required: false,
          placeholder: "Describe el servicio",
          persisted: true,
          showInList: true,
        },
        itemPriceField({ placeholder: "Ej. 350" }),
        {
          name: "duration_minutes",
          label: "Duración",
          type: "number",
          required: false,
          placeholder: "Ej. 90",
          helperText: "Duración en minutos",
          persisted: true,
          showInList: true,
          min: 1,
          step: 1,
        },
        itemStatusField,
      ],
    },
  },

  restaurant: {
    branding: {
      slogan: "Sabores únicos para cada ocasión",
      accentColor: "#f97316",
    },
    modules: {
      items: {
        label: "Platillos",
        singularLabel: "Platillo",
        description: "Administra el menú de platillos de tu restaurante.",
        createHint: "Completa el formulario para registrar un nuevo platillo.",
        editHint: "Modifica nombre, descripción, precio o estado del platillo.",
      },
    },
    fields: {
      items: [
        {
          name: "title",
          label: "Nombre del platillo",
          type: "text",
          required: true,
          placeholder: "Ej. Tacos al pastor",
          persisted: true,
          showInList: true,
        },
        {
          name: "description",
          label: "Descripción",
          type: "textarea",
          required: false,
          placeholder: "Ingredientes o notas del platillo",
          persisted: true,
          showInList: true,
        },
        itemPriceField({ placeholder: "Ej. 120" }),
        {
          name: "category",
          label: "Categoría",
          type: "text",
          required: false,
          placeholder: "Ej. Entradas, Postres, Bebidas",
          persisted: false,
          showInList: true,
        },
        itemStatusField,
      ],
    },
  },

  ecommerce: {
    branding: {
      slogan: "Productos para todos",
      accentColor: "#3b82f6",
    },
    modules: {
      items: {
        label: "Productos",
        singularLabel: "Producto",
        description: "Administra el catálogo de productos de tu tienda.",
        createHint: "Completa el formulario para registrar un nuevo producto.",
        editHint: "Modifica nombre, descripción, precio o estado del producto.",
      },
    },
    fields: {
      items: [
        {
          name: "title",
          label: "Nombre del producto",
          type: "text",
          required: true,
          placeholder: "Ej. Camiseta básica",
          persisted: true,
          showInList: true,
        },
        {
          name: "description",
          label: "Descripción",
          type: "textarea",
          required: false,
          placeholder: "Describe el producto",
          persisted: true,
          showInList: true,
        },
        itemPriceField({ placeholder: "Ej. 499" }),
        {
          name: "stock",
          label: "Stock",
          type: "number",
          required: false,
          placeholder: "Ej. 10",
          helperText: "Solo UI — requiere columna SQL en una fase futura",
          persisted: false,
          showInList: true,
          min: 0,
          step: 1,
        },
        itemStatusField,
      ],
    },
  },
} as const satisfies Record<BusinessPresetKey, BusinessPreset>;

export function isBusinessPresetKey(
  value: string,
): value is BusinessPresetKey {
  return value in businessPresets;
}
