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
