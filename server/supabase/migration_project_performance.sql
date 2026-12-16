-- Performance indexes for the tab-scoped client-project workspace API.
-- Safe to run repeatedly in production.

CREATE INDEX IF NOT EXISTS idx_project_freelancers_project_id
  ON public.project_freelancers(project_id);

CREATE INDEX IF NOT EXISTS idx_project_freelancers_freelancer_id
  ON public.project_freelancers(freelancer_id);

CREATE INDEX IF NOT EXISTS idx_client_projects_updated_at
  ON public.client_projects(updated_at DESC);
