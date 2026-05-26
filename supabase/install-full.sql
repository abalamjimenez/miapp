-- Instalación completa desde cero (plantilla base estable)
-- Consolida supabase/001 ... 016 para proyectos NUEVOS.
-- Mantén los archivos numerados como fuente de verdad para mantenimiento y upgrades.
--
-- Nota manual:
-- - Crea el bucket Storage `branding` en Supabase (público, ~2 MB, image/*).
-- - Este archivo sí aplica las políticas de `storage.objects`, pero no crea el bucket.

-- ============================================================================
-- 001-profiles-and-roles.sql
-- ============================================================================

-- 001 — Perfiles, roles y RLS (ejecutar primero). Ver supabase/README.md

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  role text not null default 'user',
  is_active boolean not null default true,
  must_change_password boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_profiles_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('user', 'admin', 'superadmin'));

-- ============================================================================
-- 002-items.sql
-- ============================================================================

-- 002 — Tabla items y RLS. Requiere 001-profiles-and-roles.sql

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

-- ============================================================================
-- 003-items-price-duration.sql
-- ============================================================================

-- 003 — Columnas price y duration_minutes en items (idempotente). Requiere 002-items.sql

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

-- ============================================================================
-- 004-site-settings.sql
-- ============================================================================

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

-- ============================================================================
-- 005-site-settings-accent-color.sql
-- ============================================================================

-- 005 — Color de acento (idempotente). Requiere 004-site-settings.sql

alter table public.site_settings
  add column if not exists accent_color text;

comment on column public.site_settings.accent_color is
  'Color principal HEX (#rrggbb). NULL = preset según business_type.';

-- ============================================================================
-- 006-site-settings-logo-image-url.sql
-- ============================================================================

-- 006 — Logo por URL (idempotente). Requiere 004-site-settings.sql

alter table public.site_settings
  add column if not exists logo_image_url text;

comment on column public.site_settings.logo_image_url is
  'URL pública del logo (http/https). NULL = avatar con inicial. Fase 8C.2B: upload a Storage.';

-- ============================================================================
-- 007-site-settings-logo-size.sql
-- ============================================================================

-- 007 — Tamaño del logo sm|md|lg|xl (idempotente). Requiere 004-site-settings.sql

alter table public.site_settings
  add column if not exists logo_size text;

comment on column public.site_settings.logo_size is
  'Tamaño del BrandLogo: sm | md | lg | xl. NULL = default md.';

-- ============================================================================
-- 008-branding-storage-policies.sql
-- ============================================================================

-- 008 — Políticas RLS bucket Storage `branding` (público, solo admin escribe)
-- Requiere 001-profiles-and-roles.sql (is_admin). Crear bucket en dashboard: público, 2 MB, image/*

-- Lectura pública (logo en runtime)
drop policy if exists "Public read branding objects" on storage.objects;
create policy "Public read branding objects"
  on storage.objects
  for select
  to public
  using (bucket_id = 'branding');

-- Solo admins autenticados pueden subir
drop policy if exists "Admins insert branding objects" on storage.objects;
create policy "Admins insert branding objects"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'branding'
    and public.is_admin()
  );

drop policy if exists "Admins update branding objects" on storage.objects;
create policy "Admins update branding objects"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'branding' and public.is_admin())
  with check (bucket_id = 'branding' and public.is_admin());

drop policy if exists "Admins delete branding objects" on storage.objects;
create policy "Admins delete branding objects"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'branding' and public.is_admin());

-- ============================================================================
-- 009-superadmin-and-registration-settings.sql
-- ============================================================================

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

-- ============================================================================
-- 010-admin-users-list.sql
-- ============================================================================

-- 010 — Listado admin de usuarios (Fase 10B.1)
-- Requiere 001-profiles-and-roles.sql y is_admin() (009)

-- Lectura de todos los perfiles para admin/superadmin
drop policy if exists "Admins can view all profiles" on public.profiles;

create policy "Admins can view all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin());

-- RPC: perfiles + email/proveedor desde auth.users (sin service_role en app)
drop function if exists public.admin_list_users();
drop function if exists public.admin_list_users() cascade;

create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  role text,
  full_name text,
  avatar_url text,
  profile_created_at timestamptz,
  auth_created_at timestamptz,
  provider text,
  account_status text
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed'
      using errcode = '42501';
  end if;

  return query
  select
    p.id,
    u.email::text,
    p.role,
    p.full_name,
    p.avatar_url,
    p.created_at as profile_created_at,
    u.created_at as auth_created_at,
    coalesce(
      nullif(trim(both '"' from (u.raw_app_meta_data ->> 'provider')), ''),
      (
        select i.provider
        from auth.identities i
        where i.user_id = u.id
        order by i.created_at asc nulls last
        limit 1
      ),
      'email'
    )::text as provider,
    'active'::text as account_status
  from public.profiles p
  inner join auth.users u on u.id = p.id
  order by p.created_at desc;
end;
$$;

revoke all on function public.admin_list_users() from public;
grant execute on function public.admin_list_users() to authenticated;

comment on function public.admin_list_users() is
  'Listado de usuarios para admin/superadmin. Fase 10B.1: solo lectura.';

-- ============================================================================
-- 011-user-role-management.sql
-- ============================================================================

-- 011 — Gestión de roles por superadmin (Fase 10B.2)
-- Requiere 009 (superadmin) y 010 (admin_list_users)

create or replace function public.is_superadmin()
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
      and role = 'superadmin'
  );
$$;

create or replace function public.count_superadmins()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.profiles
  where role = 'superadmin';
$$;

-- Actualiza solo profiles.role con reglas de seguridad (sin service_role en app)
create or replace function public.admin_update_user_role(
  target_user_id uuid,
  new_role text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_current_role text;
  superadmin_count integer;
begin
  if not public.is_superadmin() then
    raise exception 'not_allowed'
      using errcode = '42501';
  end if;

  if new_role is null or new_role not in ('user', 'admin', 'superadmin') then
    raise exception 'invalid_role'
      using errcode = '22023';
  end if;

  -- A) No auto-degradación
  if target_user_id = auth.uid() then
    raise exception 'cannot_change_own_role'
      using errcode = '42501';
  end if;

  select p.role
  into target_current_role
  from public.profiles p
  where p.id = target_user_id;

  if not found then
    raise exception 'user_not_found'
      using errcode = 'P0002';
  end if;

  if target_current_role = new_role then
    return;
  end if;

  -- B) Al menos un superadmin
  if target_current_role = 'superadmin' and new_role <> 'superadmin' then
    select public.count_superadmins() into superadmin_count;

    if superadmin_count <= 1 then
      raise exception 'last_superadmin'
        using errcode = '42501';
    end if;
  end if;

  update public.profiles
  set role = new_role
  where id = target_user_id;
end;
$$;

revoke all on function public.is_superadmin() from public;
revoke all on function public.count_superadmins() from public;
revoke all on function public.admin_update_user_role(uuid, text) from public;

grant execute on function public.is_superadmin() to authenticated;
grant execute on function public.count_superadmins() to authenticated;
grant execute on function public.admin_update_user_role(uuid, text) to authenticated;

comment on function public.admin_update_user_role(uuid, text) is
  'Cambia profiles.role. Solo superadmin. Sin auto-degradación ni eliminar último superadmin.';

-- ============================================================================
-- 012-user-active-status.sql
-- ============================================================================

-- 012 — Activar/desactivar usuarios (Fase 10B.3)
-- Requiere 011 (is_superadmin, gestión de roles)

alter table public.profiles
  add column if not exists is_active boolean not null default true;

comment on column public.profiles.is_active is
  'false = cuenta desactivada; sin acceso a rutas privadas.';

create or replace function public.count_active_superadmins()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.profiles
  where role = 'superadmin'
    and is_active = true;
$$;


drop function if exists public.admin_list_users();
drop function if exists public.admin_list_users() cascade;

-- Listado actualizado con is_active real
create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  role text,
  full_name text,
  avatar_url text,
  profile_created_at timestamptz,
  auth_created_at timestamptz,
  provider text,
  is_active boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed'
      using errcode = '42501';
  end if;

  return query
  select
    p.id,
    u.email::text,
    p.role,
    p.full_name,
    p.avatar_url,
    p.created_at as profile_created_at,
    u.created_at as auth_created_at,
    coalesce(
      nullif(trim(both '"' from (u.raw_app_meta_data ->> 'provider')), ''),
      (
        select i.provider
        from auth.identities i
        where i.user_id = u.id
        order by i.created_at asc nulls last
        limit 1
      ),
      'email'
    )::text as provider,
    p.is_active
  from public.profiles p
  inner join auth.users u on u.id = p.id
  order by p.created_at desc;
end;
$$;

create or replace function public.admin_update_user_active_status(
  target_user_id uuid,
  new_is_active boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_role text;
  target_current_active boolean;
  active_superadmin_count integer;
begin
  if not public.is_superadmin() then
    raise exception 'not_allowed'
      using errcode = '42501';
  end if;

  if new_is_active is null then
    raise exception 'invalid_status'
      using errcode = '22023';
  end if;

  select p.role, p.is_active
  into target_role, target_current_active
  from public.profiles p
  where p.id = target_user_id;

  if not found then
    raise exception 'user_not_found'
      using errcode = 'P0002';
  end if;

  if target_current_active = new_is_active then
    return;
  end if;

  -- A) No desactivarse a sí mismo
  if new_is_active = false and target_user_id = auth.uid() then
    raise exception 'cannot_deactivate_self'
      using errcode = '42501';
  end if;

  -- B) Al menos un superadmin activo
  if new_is_active = false and target_role = 'superadmin' and target_current_active then
    select public.count_active_superadmins() into active_superadmin_count;

    if active_superadmin_count <= 1 then
      raise exception 'last_active_superadmin'
        using errcode = '42501';
    end if;
  end if;

  update public.profiles
  set is_active = new_is_active
  where id = target_user_id;
end;
$$;

revoke all on function public.count_active_superadmins() from public;
grant execute on function public.count_active_superadmins() to authenticated;

revoke all on function public.admin_update_user_active_status(uuid, boolean) from public;
grant execute on function public.admin_update_user_active_status(uuid, boolean) to authenticated;

comment on function public.admin_update_user_active_status(uuid, boolean) is
  'Activa/desactiva profiles.is_active. Solo superadmin. Reglas: no auto-desactivación, ≥1 superadmin activo.';

-- ============================================================================
-- 013-force-temporary-password-change.sql
-- ============================================================================

-- 013 — Obligar cambio de contraseña temporal (Fase 10C.3)
-- Requiere 012 (is_active, admin_list_users)

alter table public.profiles
  add column if not exists must_change_password boolean not null default false;

comment on column public.profiles.must_change_password is
  'true = debe cambiar contraseña en /perfil antes de usar el resto de la app.';

drop function if exists public.admin_list_users();
drop function if exists public.admin_list_users() cascade;

-- Listado admin con estado de contraseña temporal
create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  role text,
  full_name text,
  avatar_url text,
  profile_created_at timestamptz,
  auth_created_at timestamptz,
  provider text,
  is_active boolean,
  must_change_password boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed'
      using errcode = '42501';
  end if;

  return query
  select
    p.id,
    u.email::text,
    p.role,
    p.full_name,
    p.avatar_url,
    p.created_at as profile_created_at,
    u.created_at as auth_created_at,
    coalesce(
      nullif(trim(both '"' from (u.raw_app_meta_data ->> 'provider')), ''),
      (
        select i.provider
        from auth.identities i
        where i.user_id = u.id
        order by i.created_at asc nulls last
        limit 1
      ),
      'email'
    )::text as provider,
    p.is_active,
    p.must_change_password
  from public.profiles p
  inner join auth.users u on u.id = p.id
  order by p.created_at desc;
end;
$$;

comment on function public.admin_list_users() is
  'Listado de usuarios para admin/superadmin. Incluye is_active y must_change_password.';

-- ============================================================================
-- 014-admin-audit-logs.sql
-- ============================================================================

-- 014 — Auditoría administrativa básica (Fase 10E)
-- Requiere 001 (profiles, is_admin)

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users (id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  target_email text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_created_at_idx
  on public.admin_audit_logs (created_at desc);

comment on table public.admin_audit_logs is
  'Trazabilidad de acciones admin (solo lectura para admin/superadmin).';

alter table public.admin_audit_logs enable row level security;

drop policy if exists "Admins can read audit logs" on public.admin_audit_logs;
create policy "Admins can read audit logs"
  on public.admin_audit_logs
  for select
  to authenticated
  using (public.is_admin());

-- Sin INSERT/UPDATE/DELETE directos desde cliente (solo RPC security definer)

create or replace function public.insert_admin_audit_log(
  p_action text,
  p_target_type text default null,
  p_target_id text default null,
  p_target_email text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
begin
  if not public.is_admin() then
    raise exception 'not_allowed'
      using errcode = '42501';
  end if;

  if p_action is null or trim(p_action) = '' then
    raise exception 'invalid_action'
      using errcode = '22023';
  end if;

  insert into public.admin_audit_logs (
    actor_user_id,
    action,
    target_type,
    target_id,
    target_email,
    metadata
  )
  values (
    auth.uid(),
    trim(p_action),
    nullif(trim(p_target_type), ''),
    nullif(trim(p_target_id), ''),
    nullif(trim(p_target_email), ''),
    coalesce(p_metadata, '{}'::jsonb)
  )
  returning id into new_id;

  return new_id;
end;
$$;

create or replace function public.admin_list_audit_logs(p_limit integer default 100)
returns table (
  id uuid,
  created_at timestamptz,
  action text,
  target_type text,
  target_id text,
  target_email text,
  metadata jsonb,
  actor_user_id uuid,
  actor_email text,
  actor_full_name text
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  safe_limit integer;
begin
  if not public.is_admin() then
    raise exception 'not_allowed'
      using errcode = '42501';
  end if;

  safe_limit := greatest(1, least(coalesce(p_limit, 100), 100));

  return query
  select
    l.id,
    l.created_at,
    l.action,
    l.target_type,
    l.target_id,
    l.target_email,
    l.metadata,
    l.actor_user_id,
    u.email::text as actor_email,
    p.full_name as actor_full_name
  from public.admin_audit_logs l
  left join auth.users u on u.id = l.actor_user_id
  left join public.profiles p on p.id = l.actor_user_id
  order by l.created_at desc
  limit safe_limit;
end;
$$;

revoke all on function public.insert_admin_audit_log(text, text, text, text, jsonb) from public;
grant execute on function public.insert_admin_audit_log(text, text, text, text, jsonb) to authenticated;

revoke all on function public.admin_list_audit_logs(integer) from public;
grant execute on function public.admin_list_audit_logs(integer) to authenticated;

comment on function public.insert_admin_audit_log(text, text, text, text, jsonb) is
  'Inserta log de auditoría. Solo admin/superadmin autenticado. actor_user_id = auth.uid().';

comment on function public.admin_list_audit_logs(integer) is
  'Últimos logs de auditoría (máx. 100). Solo admin/superadmin.';

-- ============================================================================
-- 015-audit-logs-list-limit.sql
-- ============================================================================

drop function if exists public.admin_list_audit_logs(integer);
drop function if exists public.admin_list_audit_logs(integer) cascade;

-- 015 — Ampliar límite de listado de auditoría (Fase 10G paginación)
-- Requiere 014 (admin_audit_logs)

create or replace function public.admin_list_audit_logs(p_limit integer default 5000)
returns table (
  id uuid,
  created_at timestamptz,
  action text,
  target_type text,
  target_id text,
  target_email text,
  metadata jsonb,
  actor_user_id uuid,
  actor_email text,
  actor_full_name text
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  safe_limit integer;
begin
  if not public.is_admin() then
    raise exception 'not_allowed'
      using errcode = '42501';
  end if;

  safe_limit := greatest(1, least(coalesce(p_limit, 5000), 5000));

  return query
  select
    l.id,
    l.created_at,
    l.action,
    l.target_type,
    l.target_id,
    l.target_email,
    l.metadata,
    l.actor_user_id,
    u.email::text as actor_email,
    p.full_name as actor_full_name
  from public.admin_audit_logs l
  left join auth.users u on u.id = l.actor_user_id
  left join public.profiles p on p.id = l.actor_user_id
  order by l.created_at desc
  limit safe_limit;
end;
$$;

comment on function public.admin_list_audit_logs(integer) is
  'Logs de auditoría (máx. 5000). Paginación en app; futuro: SQL offset/limit.';

-- ============================================================================
-- 016-enabled-modules.sql
-- ============================================================================

-- Fase 11B: módulos activos persistidos en site_settings
alter table public.site_settings
  add column if not exists enabled_modules text[] null;

comment on column public.site_settings.enabled_modules is
  'Claves de módulos activos (catálogo lib/modules). NULL = defaults del preset.';
