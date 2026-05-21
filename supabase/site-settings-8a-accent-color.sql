-- Fase 8A — Color de acento configurable (idempotente)
-- Ejecutar en Supabase SQL Editor si ya tienes site_settings creada

alter table public.site_settings
  add column if not exists accent_color text;

comment on column public.site_settings.accent_color is
  'Color principal HEX (#rrggbb). NULL = preset según business_type.';
