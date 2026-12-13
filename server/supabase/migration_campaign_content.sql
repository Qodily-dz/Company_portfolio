-- Campaign workspace content items. Additive and safe for existing campaigns.
CREATE TABLE IF NOT EXISTS public.campaign_content (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  campaign_id TEXT NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content_type TEXT NOT NULL DEFAULT 'POST' CHECK (content_type IN ('POST','CAROUSEL','REEL','VIDEO','STORY','TEXT')),
  platforms TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  status TEXT NOT NULL DEFAULT 'IDEA' CHECK (status IN ('IDEA','DRAFT','IN_REVIEW','APPROVED','PLANNED','PUBLISHED')),
  caption TEXT NOT NULL DEFAULT '',
  hashtags TEXT NOT NULL DEFAULT '',
  call_to_action TEXT NOT NULL DEFAULT '',
  link_url TEXT,
  script TEXT NOT NULL DEFAULT '',
  production_notes TEXT NOT NULL DEFAULT '',
  asset_url TEXT,
  asset_name TEXT,
  asset_mime TEXT,
  owner_id TEXT REFERENCES public.admin_users(id) ON DELETE SET NULL,
  planned_at TIMESTAMPTZ,
  published_url TEXT,
  review_notes TEXT NOT NULL DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_campaign_content_campaign_id ON public.campaign_content(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_content_planned_at ON public.campaign_content(planned_at);
CREATE INDEX IF NOT EXISTS idx_campaign_content_status ON public.campaign_content(status);
ALTER TABLE public.campaign_content ENABLE ROW LEVEL SECURITY;
