-- 013 — Obligar cambio de contraseña temporal (Fase 10C.3)
-- Requiere 012 (is_active, admin_list_users)

alter table public.profiles
  add column if not exists must_change_password boolean not null default false;

comment on column public.profiles.must_change_password is
  'true = debe cambiar contraseña en /perfil antes de usar el resto de la app.';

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
