import type { ModuleFieldConfig } from "@/types/module-field";

type SettingsFieldTableProps = {
  fields: readonly ModuleFieldConfig[];
};

function formatBool(value: boolean): string {
  return value ? "Sí" : "No";
}

export function SettingsFieldTable({ fields }: SettingsFieldTableProps) {
  if (fields.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No hay campos configurados.</p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left">
            <th className="px-3 py-2 font-medium">name</th>
            <th className="px-3 py-2 font-medium">label</th>
            <th className="px-3 py-2 font-medium">type</th>
            <th className="px-3 py-2 font-medium">persisted</th>
            <th className="px-3 py-2 font-medium">showInList</th>
            <th className="px-3 py-2 font-medium">required</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => (
            <tr key={field.name} className="border-b last:border-0">
              <td className="px-3 py-2 font-mono text-xs">{field.name}</td>
              <td className="px-3 py-2">{field.label}</td>
              <td className="px-3 py-2 font-mono text-xs">{field.type}</td>
              <td className="px-3 py-2">{formatBool(field.persisted)}</td>
              <td className="px-3 py-2">{formatBool(field.showInList)}</td>
              <td className="px-3 py-2">{formatBool(field.required)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
