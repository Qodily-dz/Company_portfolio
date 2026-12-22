-- Public content translations and shared calendar preferences.
ALTER TABLE public.site_config
  ADD COLUMN IF NOT EXISTS content_translations jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS time_zone text NOT NULL DEFAULT 'Africa/Algiers',
  ADD COLUMN IF NOT EXISTS weekend_days text NOT NULL DEFAULT 'friday-saturday',
  ADD COLUMN IF NOT EXISTS date_format text NOT NULL DEFAULT 'DD/MM/YYYY';
