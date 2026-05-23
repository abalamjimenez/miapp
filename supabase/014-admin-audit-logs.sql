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
