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
