import { readSearchParam } from "@/lib/admin/list-filter-utils";

export const DEFAULT_PAGE = 1;
export const DEFAULT_PER_PAGE = 10;

export const ALLOWED_PER_PAGE = [10, 25, 50] as const;
export type AllowedPerPage = (typeof ALLOWED_PER_PAGE)[number];

export type PaginationParams = {
  page: number;
  perPage: AllowedPerPage;
};

function parsePositiveInt(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback;
  }
  return parsed;
}

function parsePerPage(value: string): AllowedPerPage {
  const parsed = parsePositiveInt(value, DEFAULT_PER_PAGE);
  if (ALLOWED_PER_PAGE.includes(parsed as AllowedPerPage)) {
    return parsed as AllowedPerPage;
  }
  return DEFAULT_PER_PAGE;
}

export function parsePaginationSearchParams(
  params: Record<string, string | string[] | undefined>,
): PaginationParams {
  return {
    page: parsePositiveInt(readSearchParam(params, "page"), DEFAULT_PAGE),
    perPage: parsePerPage(readSearchParam(params, "perPage")),
  };
}

/** Entradas para URL (omitir defaults). */
export function paginationQueryEntries(
  pagination: PaginationParams,
): Record<string, string | undefined> {
  return {
    page: pagination.page > DEFAULT_PAGE ? String(pagination.page) : undefined,
    perPage:
      pagination.perPage !== DEFAULT_PER_PAGE
        ? String(pagination.perPage)
        : undefined,
  };
}
