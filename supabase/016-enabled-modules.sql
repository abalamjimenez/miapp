-- Fase 11B: módulos activos persistidos en site_settings
alter table public.site_settings
  add column if not exists enabled_modules text[] null;

comment on column public.site_settings.enabled_modules is
  'Claves de módulos activos (catálogo lib/modules). NULL = defaults del preset.';
