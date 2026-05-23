-- 009 — Rol superadmin + allow_public_registration (idempotente)
-- Requiere 001-profiles-and-roles.sql y 004-site-settings.sql

-- Constraint de roles en profiles
alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('user', 'admin', 'superadmin'));

-- is_admin(): admin y superadmin (RLS site_settings, storage, etc.)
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

-- Registro público configurable (NULL en DB = fallback archivo al leer)
alter table public.site_settings
  add column if not exists allow_public_registration boolean;

comment on column public.site_settings.allow_public_registration is
  'Si false, bloquea registro en /registro. NULL = usar valor de lib/site-config.ts (default true).';
