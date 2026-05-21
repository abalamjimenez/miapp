-- Fase 4B — Precio y duración en public.items
-- Ejecutar manualmente en Supabase SQL Editor (proyectos que ya tienen la tabla items)

alter table public.items
  add column if not exists price numeric(10, 2),
  add column if not exists duration_minutes integer;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'items_price_non_negative'
      and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_price_non_negative
      check (price is null or price >= 0);
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'items_duration_minutes_positive'
      and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_duration_minutes_positive
      check (duration_minutes is null or duration_minutes > 0);
  end if;
end
$$;
