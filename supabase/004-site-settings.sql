-- 004 — Configuración global site_settings (una fila). Requiere 001-profiles-and-roles.sql

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  singleton_key int not null default 1,

  app_name text,
  app_short_name text,
  app_description text,
  app_url text,

  business_type text,
  business_name text,
  business_category text,

  logo_text text,
  slogan text,
  accent_color text,
  logo_image_url text,
  logo_size text,
  allow_public_registration boolean,
  enabled_modules text[],

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint site_settings_singleton_key_unique unique (singleton_key)
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'superadmin')
  );
$$;

alter table public.site_settings enable row level security;

drop policy if exists "Anyone can read site settings" on public.site_settings;
drop policy if exists "Admins can insert site settings" on public.site_settings;
drop policy if exists "Admins can update site settings" on public.site_settings;
drop policy if exists "Admins can delete site settings" on public.site_settings;

create policy "Anyone can read site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert site settings"
  on public.site_settings
  for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update site settings"
  on public.site_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete site settings"
  on public.site_settings
  for delete
  to authenticated
  using (public.is_admin());

create or replace function public.set_site_settings_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_settings_set_updated_at on public.site_settings;

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row
  execute function public.set_site_settings_updated_at();

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
