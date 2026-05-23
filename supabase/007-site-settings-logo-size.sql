-- 007 — Tamaño del logo sm|md|lg|xl (idempotente). Requiere 004-site-settings.sql

alter table public.site_settings
  add column if not exists logo_size text;

comment on column public.site_settings.logo_size is
  'Tamaño del BrandLogo: sm | md | lg | xl. NULL = default md.';
