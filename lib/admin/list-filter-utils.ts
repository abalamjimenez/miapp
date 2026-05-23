/** Utilidades compartidas para filtros con search params (Fase 10F). */

export function readSearchParam(
  params: Record<string, string | string[] | undefined>,
  key: string,
): string {
  const value = params[key];
  if (Array.isArray(value)) {
    return value[0]?.trim() ?? "";
  }
  return value?.trim() ?? "";
}

export function buildFilterQueryString(
  entries: Record<string, string | undefined | null>,
): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(entries)) {
    const trimmed = value?.trim();
    if (trimmed) {
      params.set(key, trimmed);
    }
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function matchesQuery(haystack: string | null | undefined, query: string): boolean {
  if (!query) {
    return true;
  }
  return (haystack ?? "").toLowerCase().includes(query.toLowerCase());
}
