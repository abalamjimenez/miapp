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
