"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  ALLOWED_PER_PAGE,
  DEFAULT_PAGE,
  DEFAULT_PER_PAGE,
  type AllowedPerPage,
  type PaginationParams,
} from "@/lib/pagination/pagination-search-params";
import { formatPaginationRangeLabel } from "@/lib/pagination/paginate-items";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

type PaginationControlsProps = {
  pagination: PaginationParams;
  totalItems: number;
  rangeStart: number;
  rangeEnd: number;
  totalPages: number;
  noun: string;
  buildHref: (pagination: PaginationParams) => string;
  className?: string;
};

const selectClassName =
  "flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

export function PaginationControls({
  pagination,
  totalItems,
  rangeStart,
  rangeEnd,
  totalPages,
  noun,
  buildHref,
  className,
}: PaginationControlsProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  if (totalItems === 0) {
    return null;
  }

  const rangeLabel = formatPaginationRangeLabel(
    { rangeStart, rangeEnd, totalItems },
    noun,
  );
  const pageLabel = `Página ${pagination.page} de ${totalPages}`;
  const prevPage = Math.max(DEFAULT_PAGE, pagination.page - 1);
  const nextPage = Math.min(totalPages, pagination.page + 1);
  const canPrev = pagination.page > DEFAULT_PAGE;
  const canNext = pagination.page < totalPages;

  function handlePerPageChange(value: string) {
    const perPage = Number.parseInt(value, 10) as AllowedPerPage;
    if (!ALLOWED_PER_PAGE.includes(perPage)) {
      return;
    }
    startTransition(() => {
      router.push(
        buildHref({
          page: DEFAULT_PAGE,
          perPage,
        }),
      );
    });
  }

  return (
    <nav
      aria-label="Paginación"
      className={cn(
        "flex flex-col gap-4 rounded-lg border border-border bg-muted/20 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="space-y-1 text-sm text-muted-foreground">
        <p>
          <span className="text-foreground font-medium">{rangeLabel}</span>
        </p>
        <p>{pageLabel}</p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="pagination-per-page" className="text-xs">
            Por página
          </Label>
          <select
            id="pagination-per-page"
            value={pagination.perPage}
            onChange={(event) => handlePerPageChange(event.target.value)}
            className={selectClassName}
          >
            {ALLOWED_PER_PAGE.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          {canPrev ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={buildHref({ ...pagination, page: prevPage })}>
                Anterior
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Anterior
            </Button>
          )}
          {canNext ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={buildHref({ ...pagination, page: nextPage })}>
                Siguiente
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Siguiente
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
