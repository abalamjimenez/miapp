import type {
  AllowedPerPage,
  PaginationParams,
} from "@/lib/pagination/pagination-search-params";

export type PaginatedResult<T> = {
  items: T[];
  page: number;
  perPage: AllowedPerPage;
  totalItems: number;
  totalPages: number;
  rangeStart: number;
  rangeEnd: number;
};

export function paginateItems<T>(
  items: T[],
  page: number,
  perPage: AllowedPerPage,
): PaginatedResult<T> {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * perPage;
  const endIndex = Math.min(startIndex + perPage, totalItems);

  return {
    items: items.slice(startIndex, endIndex),
    page: safePage,
    perPage,
    totalItems,
    totalPages,
    rangeStart: totalItems === 0 ? 0 : startIndex + 1,
    rangeEnd: endIndex,
  };
}

export function formatPaginationRangeLabel(
  result: Pick<
    PaginatedResult<unknown>,
    "rangeStart" | "rangeEnd" | "totalItems"
  >,
  noun: string,
): string {
  if (result.totalItems === 0) {
    return `0 ${noun}`;
  }
  return `Mostrando ${result.rangeStart}–${result.rangeEnd} de ${result.totalItems} ${noun}`;
}

export function mergePaginationWithFilters<T extends PaginationParams>(
  filters: T,
  pagination: PaginationParams,
): T & PaginationParams {
  return { ...filters, ...pagination };
}
