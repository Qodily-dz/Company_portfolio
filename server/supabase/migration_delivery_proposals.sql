-- Qodily — Proposal foundation and proposal-to-project baseline
-- Additive migration. Run after migration_operations.sql.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'proposal_status') THEN
    CREATE TYPE proposal_status AS ENUM ('DRAFT', 'SENT', 'CLIENT_REVIEW', 'REVISION_REQUESTED', 'ACCEPTED', 'ARCHIVED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'proposal_version_status') THEN
    CREATE TYPE proposal_version_status AS ENUM ('DRAFT', 'SENT', 'CLIENT_REVIEW', 'REVISION_REQUESTED', 'ACCEPTED', 'SUPERSEDED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'proposal_payment_status') THEN
    CREATE TYPE proposal_payment_status AS ENUM ('SCHEDULED', 'DUE', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'WAIVED', 'CANCELLED');
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'delivery_project_status') THEN
    ALTER TYPE delivery_project_status ADD VALUE IF NOT EXISTS 'AWAITING_DEPOSIT';
    ALTER TYPE delivery_project_status ADD VALUE IF NOT EXISTS 'ACTIVE';
    ALTER TYPE delivery_project_status ADD VALUE IF NOT EXISTS 'ON_HOLD';
    ALTER TYPE delivery_project_status ADD VALUE IF NOT EXISTS 'REVIEW';
    ALTER TYPE delivery_project_status ADD VALUE IF NOT EXISTS 'CLOSED';
    ALTER TYPE delivery_project_status ADD VALUE IF NOT EXISTS 'ARCHIVED';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS proposals (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  lead_id TEXT REFERENCES contact_requests(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  project_name TEXT NOT NULL,
  prepared_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  primary_language locale NOT NULL DEFAULT 'en',
  status proposal_status NOT NULL DEFAULT 'DRAFT',
  valid_until DATE,
  current_version_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (client_id IS NOT NULL OR lead_id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS proposal_versions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  proposal_id TEXT NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL CHECK (version_number > 0),
  status proposal_version_status NOT NULL DEFAULT 'DRAFT',
  currency TEXT NOT NULL DEFAULT 'DZD',
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  discount_type TEXT CHECK (discount_type IS NULL OR discount_type IN ('PERCENT', 'FIXED')),
  discount_value NUMERIC(12,2) CHECK (discount_value IS NULL OR discount_value >= 0),
  warranty_days INTEGER NOT NULL DEFAULT 30 CHECK (warranty_days > 0 AND warranty_days <= 3650),
  change_summary TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  sent_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  accepted_language locale,
  acceptance_evidence TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (proposal_id, version_number)
);

ALTER TABLE proposals
  ADD CONSTRAINT proposals_current_version_fk
  FOREIGN KEY (current_version_id) REFERENCES proposal_versions(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS proposal_translations (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  version_id TEXT NOT NULL REFERENCES proposal_versions(id) ON DELETE CASCADE,
  locale locale NOT NULL,
  cover_title TEXT NOT NULL DEFAULT '',
  executive_summary TEXT NOT NULL DEFAULT '',
  about_qodily TEXT NOT NULL DEFAULT '',
  project_vision TEXT NOT NULL DEFAULT '',
  objectives JSONB NOT NULL DEFAULT '[]',
  scope JSONB NOT NULL DEFAULT '{}',
  functional_requirements JSONB NOT NULL DEFAULT '[]',
  non_functional_requirements JSONB NOT NULL DEFAULT '[]',
  technology_architecture JSONB NOT NULL DEFAULT '{}',
  client_responsibilities JSONB NOT NULL DEFAULT '[]',
  assumptions JSONB NOT NULL DEFAULT '[]',
  support_terms TEXT NOT NULL DEFAULT '',
  closing_terms TEXT NOT NULL DEFAULT '',
  completeness JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (version_id, locale)
);

CREATE TABLE IF NOT EXISTS proposal_phases (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  version_id TEXT NOT NULL REFERENCES proposal_versions(id) ON DELETE CASCADE,
  phase_number INTEGER NOT NULL CHECK (phase_number > 0),
  name TEXT NOT NULL,
  objective TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  deliverables JSONB NOT NULL DEFAULT '[]',
  acceptance_criteria JSONB NOT NULL DEFAULT '[]',
  client_inputs JSONB NOT NULL DEFAULT '[]',
  dependencies JSONB NOT NULL DEFAULT '[]',
  price_dzd NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (price_dzd >= 0),
  starts_on DATE,
  due_on DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (version_id, phase_number)
);

CREATE TABLE IF NOT EXISTS proposal_payment_milestones (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  version_id TEXT NOT NULL REFERENCES proposal_versions(id) ON DELETE CASCADE,
  phase_id TEXT REFERENCES proposal_phases(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  amount_dzd NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount_dzd >= 0),
  percent NUMERIC(5,2) CHECK (percent IS NULL OR (percent >= 0 AND percent <= 100)),
  target_date DATE,
  trigger_condition TEXT NOT NULL DEFAULT '',
  status proposal_payment_status NOT NULL DEFAULT 'SCHEDULED',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS proposal_id TEXT REFERENCES proposals(id) ON DELETE SET NULL;
ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS proposal_version_id TEXT REFERENCES proposal_versions(id) ON DELETE SET NULL;
ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS deposit_status TEXT NOT NULL DEFAULT 'NOT_REQUIRED';
ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS deposit_amount_dzd NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (deposit_amount_dzd >= 0);
ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS warranty_days INTEGER;
ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS warranty_started_at TIMESTAMPTZ;
ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS closed_at TIMESTAMPTZ;

ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_payment_milestones ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_proposals_client_id ON proposals(client_id);
CREATE INDEX IF NOT EXISTS idx_proposals_lead_id ON proposals(lead_id);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);
CREATE INDEX IF NOT EXISTS idx_proposal_versions_proposal_id ON proposal_versions(proposal_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_proposal_translations_version_id ON proposal_translations(version_id);
CREATE INDEX IF NOT EXISTS idx_proposal_phases_version_id ON proposal_phases(version_id, phase_number);
CREATE INDEX IF NOT EXISTS idx_proposal_milestones_version_id ON proposal_payment_milestones(version_id);
CREATE INDEX IF NOT EXISTS idx_client_projects_proposal_id ON client_projects(proposal_id);

NOTIFY pgrst, 'reload schema';
