-- Fase 8C.2B — Políticas RLS para bucket Storage `branding` (público, solo admin escribe)
-- El bucket debe existir en el dashboard: público, límite 2 MB, MIME image/*
-- Ejecutar en Supabase SQL Editor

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
