"use client";

import { ExportCsvButton } from "@/components/admin/export-csv-button";
import { FilterSearchInput } from "@/components/admin/filter-search-input";
import { FilterSelect } from "@/components/admin/filter-select";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import {
  buildUserListExportHref,
  buildUserListFilterHref,
  hasActiveUserListFilters,
  USER_ACTIVE_FILTER_OPTIONS,
  USER_PASSWORD_FILTER_OPTIONS,
  USER_ROLE_FILTER_OPTIONS,
  type UserListFilters,
} from "@/lib/users/user-list-filters";
import type { PaginationParams } from "@/lib/pagination/pagination-search-params";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";

type UsersFiltersProps = {
  filters: UserListFilters;
  pagination: PaginationParams;
  filteredCount: number;
  totalCount: number;
};

export function UsersFilters({
  filters,
  pagination,
  filteredCount,
  totalCount,
}: UsersFiltersProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [draft, setDraft] = useState(filters);

  useEffect(() => {
    setDraft(filters);
  }, [filters]);

  const pushFilters = useCallback(
    (next: UserListFilters) => {
      startTransition(() => {
        router.push(
          buildUserListFilterHref(next, { perPage: pagination.perPage }),
        );
      });
    },
    [router, pagination.perPage],
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pushFilters(draft);
  }

  const hasFilters = hasActiveUserListFilters(filters);
  const countLabel =
    hasFilters && filteredCount !== totalCount
      ? `${filteredCount} de ${totalCount} usuarios`
      : `${filteredCount} usuario${filteredCount === 1 ? "" : "s"}`;

  return (
    <section className="rounded-lg border border-border bg-muted/20 p-4 space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FilterSearchInput
            id="users-filter-q"
            name="q"
            label="Buscar por email"
            value={draft.q}
            onChange={(q) => setDraft((prev) => ({ ...prev, q }))}
            placeholder="correo@ejemplo.com"
            className="md:col-span-2 xl:col-span-1"
          />
          <FilterSelect
            id="users-filter-role"
            name="role"
            label="Rol"
            value={draft.role}
            options={USER_ROLE_FILTER_OPTIONS}
            onChange={(role) => {
              const next = { ...draft, role };
              setDraft(next);
              pushFilters(next);
            }}
          />
          <FilterSelect
            id="users-filter-active"
            name="active"
            label="Estado"
            value={draft.active}
            options={USER_ACTIVE_FILTER_OPTIONS}
            onChange={(active) => {
              const next = { ...draft, active };
              setDraft(next);
              pushFilters(next);
            }}
          />
          <FilterSelect
            id="users-filter-password"
            name="password"
            label="Contraseña"
            value={draft.password}
            options={USER_PASSWORD_FILTER_OPTIONS}
            onChange={(password) => {
              const next = { ...draft, password };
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
                <Link href={ROUTES.ADMIN_USERS}>Limpiar filtros</Link>
              </Button>
            ) : null}
            <p className="text-sm text-muted-foreground w-full sm:w-auto sm:ml-2">
              {countLabel} encontrados
            </p>
          </div>
          <ExportCsvButton
            href={buildUserListExportHref(filters)}
            hasActiveFilters={hasFilters}
          />
        </div>
      </form>
    </section>
  );
}
