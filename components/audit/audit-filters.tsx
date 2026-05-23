"use client";

import { ExportCsvButton } from "@/components/admin/export-csv-button";
import { FilterSearchInput } from "@/components/admin/filter-search-input";
import { FilterSelect } from "@/components/admin/filter-select";
import { Button } from "@/components/ui/button";
import {
  AUDIT_ACTION_FILTER_OPTIONS,
  AUDIT_DATE_RANGE_OPTIONS,
  buildAuditListExportHref,
  buildAuditListFilterHref,
  hasActiveAuditListFilters,
  type AuditListFilters,
} from "@/lib/audit/audit-list-filters";
import type { PaginationParams } from "@/lib/pagination/pagination-search-params";
import { ROUTES } from "@/lib/routes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";

type AuditFiltersProps = {
  filters: AuditListFilters;
  pagination: PaginationParams;
  filteredCount: number;
  fetchedCount: number;
};

export function AuditFilters({
  filters,
  pagination,
  filteredCount,
  fetchedCount,
}: AuditFiltersProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [draft, setDraft] = useState(filters);

  useEffect(() => {
    setDraft(filters);
  }, [filters]);

  const pushFilters = useCallback(
    (next: AuditListFilters) => {
      startTransition(() => {
        router.push(
          buildAuditListFilterHref(next, { perPage: pagination.perPage }),
        );
      });
    },
    [router, pagination.perPage],
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pushFilters(draft);
  }

  const hasFilters = hasActiveAuditListFilters(filters);
  const countLabel =
    hasFilters && filteredCount !== fetchedCount
      ? `${filteredCount} de ${fetchedCount} registros cargados`
      : `${filteredCount} registro${filteredCount === 1 ? "" : "s"}`;

  return (
    <section className="rounded-lg border border-border bg-muted/20 p-4 space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <FilterSearchInput
            id="audit-filter-q"
            name="q"
            label="Buscar actor u objetivo"
            value={draft.q}
            onChange={(q) => setDraft((prev) => ({ ...prev, q }))}
            placeholder="email, actor o acción"
            className="md:col-span-2 xl:col-span-1"
          />
          <FilterSelect
            id="audit-filter-action"
            name="action"
            label="Acción"
            value={draft.action}
            options={AUDIT_ACTION_FILTER_OPTIONS}
            onChange={(action) => {
              const next = { ...draft, action };
              setDraft(next);
              pushFilters(next);
            }}
          />
          <FilterSelect
            id="audit-filter-range"
            name="range"
            label="Fecha"
            value={draft.range}
            options={AUDIT_DATE_RANGE_OPTIONS}
            onChange={(range) => {
              const next = { ...draft, range };
              setDraft(next);
              pushFilters(next);
            }}
          />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="sm" variant="secondary">
              Buscar
            </Button>
            {hasFilters ? (
              <Button type="button" size="sm" variant="ghost" asChild>
                <Link href={ROUTES.ADMIN_AUDIT}>Limpiar filtros</Link>
              </Button>
            ) : null}
            <p className="text-sm text-muted-foreground w-full sm:w-auto sm:ml-2">
              {countLabel} encontrados
            </p>
          </div>
          <ExportCsvButton
            href={buildAuditListExportHref(filters)}
            hasActiveFilters={hasFilters}
          />
        </div>
      </form>
    </section>
  );
}
