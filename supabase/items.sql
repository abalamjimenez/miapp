-- Ejecutar manualmente en Supabase SQL Editor (Fase 9 — CRUD Items)

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  price numeric(10, 2),
  duration_minutes integer,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists items_user_id_idx on public.items (user_id);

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

alter table public.items enable row level security;

drop policy if exists "Users can view own items" on public.items;
drop policy if exists "Users can insert own items" on public.items;
drop policy if exists "Users can update own items" on public.items;
drop policy if exists "Users can delete own items" on public.items;

create policy "Users can view own items"
  on public.items
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own items"
  on public.items
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own items"
  on public.items
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own items"
  on public.items
  for delete
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.set_items_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists items_set_updated_at on public.items;

create trigger items_set_updated_at
  before update on public.items
  for each row
  execute function public.set_items_updated_at();

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.items to authenticated;
