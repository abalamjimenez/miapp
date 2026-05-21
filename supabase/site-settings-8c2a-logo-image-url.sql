-- Fase 8C.2A — Logo por URL (sin upload; idempotente)
-- Ejecutar en Supabase SQL Editor si ya tienes site_settings creada

alter table public.site_settings
  add column if not exists logo_image_url text;

comment on column public.site_settings.logo_image_url is
  'URL pública del logo (http/https). NULL = avatar con inicial. Fase 8C.2B: upload a Storage.';
