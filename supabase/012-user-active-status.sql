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
