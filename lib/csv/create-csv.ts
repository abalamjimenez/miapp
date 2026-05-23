/** Utilidades CSV reutilizables (Fase 10H). */

export function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  const str =
    value instanceof Date
      ? value.toISOString()
      : typeof value === "boolean"
        ? value
          ? "true"
          : "false"
        : String(value);

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

export function createCsv(
  headers: string[],
  rows: unknown[][],
): string {
  const headerLine = headers.map(escapeCsvValue).join(",");
  const bodyLines = rows.map((row) =>
    row.map((cell) => escapeCsvValue(cell)).join(","),
  );

  return `\uFEFF${[headerLine, ...bodyLines].join("\r\n")}`;
}

export function createCsvResponse(csv: string, filename: string): Response {
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export function buildCsvFilename(prefix: string): string {
  const date = new Date().toISOString().slice(0, 10);
  return `${prefix}-${date}.csv`;
}

export function searchParamsToRecord(
  searchParams: URLSearchParams,
): Record<string, string | string[] | undefined> {
  const params: Record<string, string | string[] | undefined> = {};
  searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return params;
}
