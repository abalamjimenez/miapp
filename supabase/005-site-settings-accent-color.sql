-- 005 — Color de acento (idempotente). Requiere 004-site-settings.sql

alter table public.site_settings
  add column if not exists accent_color text;

comment on column public.site_settings.accent_color is
  'Color principal HEX (#rrggbb). NULL = preset según business_type.';
