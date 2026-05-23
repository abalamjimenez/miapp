import { formatRoleLabel } from "@/types/roles";

type AuditMetadataSummaryProps = {
  action: string;
  metadata: Record<string, unknown>;
};

function formatValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "—";
  }
  if (typeof value === "boolean") {
    return value ? "sí" : "no";
  }
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join(", ") : "—";
  }
  return String(value);
}

export function AuditMetadataSummary({
  action,
  metadata,
}: AuditMetadataSummaryProps) {
  if (!metadata || Object.keys(metadata).length === 0) {
    return <span className="text-muted-foreground">—</span>;
  }

  const entries: { label: string; value: string }[] = [];

  if (action === "user.created") {
    if ("role" in metadata) {
      entries.push({
        label: "Rol",
        value: formatRoleLabel(String(metadata.role)),
      });
    }
    if ("is_active" in metadata) {
      entries.push({ label: "Activo", value: formatValue(metadata.is_active) });
    }
    if ("must_change_password" in metadata) {
      entries.push({
        label: "Cambio obligatorio",
        value: formatValue(metadata.must_change_password),
      });
    }
  }

  if (action === "user.role_changed") {
    if ("previous_role" in metadata) {
      entries.push({
        label: "Rol anterior",
        value: formatRoleLabel(String(metadata.previous_role)),
      });
    }
    if ("new_role" in metadata) {
      entries.push({
        label: "Rol nuevo",
        value: formatRoleLabel(String(metadata.new_role)),
      });
    }
  }

  if (action === "user.activated" || action === "user.deactivated") {
    if ("previous_is_active" in metadata) {
      entries.push({
        label: "Antes",
        value: formatValue(metadata.previous_is_active),
      });
    }
    if ("new_is_active" in metadata) {
      entries.push({
        label: "Después",
        value: formatValue(metadata.new_is_active),
      });
    }
  }

  if (action === "user.password_reset") {
    if ("must_change_password" in metadata) {
      entries.push({
        label: "Cambio obligatorio",
        value: formatValue(metadata.must_change_password),
      });
    }
    entries.push({
      label: "Contraseña en log",
      value: formatValue(metadata.password_logged ?? false),
    });
  }

  if (action === "settings.updated") {
    if ("source" in metadata) {
      entries.push({ label: "Origen", value: formatValue(metadata.source) });
    }
    if (Array.isArray(metadata.changed_fields)) {
      entries.push({
        label: "Campos",
        value: metadata.changed_fields.join(", "),
      });
    }
  }

  if (action === "settings.reset") {
    if ("source_after" in metadata) {
      entries.push({
        label: "Origen tras reset",
        value: formatValue(metadata.source_after),
      });
    }
  }

  if (action === "users.exported" || action === "audit.exported") {
    if ("result_count" in metadata) {
      entries.push({
        label: "Registros exportados",
        value: formatValue(metadata.result_count),
      });
    }
    if (metadata.filters && typeof metadata.filters === "object") {
      entries.push({
        label: "Filtros",
        value: JSON.stringify(metadata.filters),
      });
    }
  }

  if (entries.length === 0) {
    return (
      <code className="text-[11px] text-muted-foreground break-all">
        {JSON.stringify(metadata)}
      </code>
    );
  }

  return (
    <ul className="text-xs text-muted-foreground space-y-0.5">
      {entries.map((entry) => (
        <li key={entry.label}>
          <span className="text-foreground/80">{entry.label}:</span> {entry.value}
        </li>
      ))}
    </ul>
  );
}
