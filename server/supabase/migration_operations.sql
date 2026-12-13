-- QODILY-DZ — Operations layer
-- Additive migration for leads, campaigns, delivery projects, freelancers and finance.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lead_type') THEN
    CREATE TYPE lead_type AS ENUM ('CLIENT', 'PARTNER', 'OTHER');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lead_stage') THEN
    CREATE TYPE lead_stage AS ENUM ('NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST', 'CLOSED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'delivery_project_status') THEN
    CREATE TYPE delivery_project_status AS ENUM ('PLANNING', 'IN_PROGRESS', 'BLOCKED', 'DELIVERED', 'CANCELLED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'financial_direction') THEN
    CREATE TYPE financial_direction AS ENUM ('INCOME', 'EXPENSE', 'REFUND');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'financial_status') THEN
    CREATE TYPE financial_status AS ENUM ('PLANNED', 'PENDING', 'SETTLED', 'VOIDED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payout_status') THEN
    CREATE TYPE payout_status AS ENUM ('PLANNED', 'DUE', 'PAID', 'VOIDED');
  END IF;
END $$;

ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS display_role TEXT;

ALTER TYPE admin_role ADD VALUE IF NOT EXISTS 'FOUNDER';
ALTER TYPE admin_role ADD VALUE IF NOT EXISTS 'FREELANCER';

ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS lead_type lead_type NOT NULL DEFAULT 'CLIENT';
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS lead_stage lead_stage NOT NULL DEFAULT 'NEW';
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'website';
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS campaign_id TEXT;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS owner_id TEXT REFERENCES admin_users(id);
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS next_follow_up_at TIMESTAMPTZ;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS lost_reason TEXT;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS utm_source TEXT;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS utm_medium TEXT;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS utm_campaign TEXT;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS utm_content TEXT;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS utm_term TEXT;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS client_id TEXT;
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
ALTER TABLE contact_requests ALTER COLUMN email DROP NOT NULL;

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT,
  phone TEXT,
  country TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  objective TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL DEFAULT 'other',
  status TEXT NOT NULL DEFAULT 'PLANNED',
  budget NUMERIC(12,2),
  currency TEXT NOT NULL DEFAULT 'EUR',
  starts_at DATE,
  ends_at DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS client_projects (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  lead_id TEXT REFERENCES contact_requests(id) ON DELETE SET NULL,
  portfolio_project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  status delivery_project_status NOT NULL DEFAULT 'PLANNING',
  progress_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  agreed_price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (agreed_price >= 0),
  currency TEXT NOT NULL DEFAULT 'EUR',
  starts_at DATE,
  due_at DATE,
  description TEXT NOT NULL DEFAULT '',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS lead_id TEXT REFERENCES contact_requests(id) ON DELETE SET NULL;
ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS project_documents (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  document_type TEXT NOT NULL DEFAULT 'OTHER',
  url TEXT NOT NULL,
  storage_path TEXT,
  mime_type TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE project_documents ADD COLUMN IF NOT EXISTS storage_path TEXT;

-- Private bucket for proposal PDFs uploaded from the admin workspace.
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-documents', 'project-documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS freelancers (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  country TEXT,
  skills JSONB NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  notes TEXT,
  messaging_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_freelancers (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  freelancer_id TEXT NOT NULL REFERENCES freelancers(id) ON DELETE RESTRICT,
  pool_share_percent NUMERIC(5,2) NOT NULL CHECK (pool_share_percent >= 0 AND pool_share_percent <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(project_id, freelancer_id)
);

CREATE TABLE IF NOT EXISTS payout_schedules (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_freelancer_id TEXT NOT NULL REFERENCES project_freelancers(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  percent_of_payout NUMERIC(5,2) NOT NULL CHECK (percent_of_payout >= 0 AND percent_of_payout <= 100),
  due_at DATE,
  status payout_status NOT NULL DEFAULT 'PLANNED',
  paid_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS financial_transactions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  direction financial_direction NOT NULL,
  status financial_status NOT NULL DEFAULT 'SETTLED',
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'EUR',
  occurred_on DATE NOT NULL DEFAULT CURRENT_DATE,
  project_id TEXT REFERENCES client_projects(id) ON DELETE SET NULL,
  campaign_id TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
  freelancer_id TEXT REFERENCES freelancers(id) ON DELETE SET NULL,
  external_reference TEXT,
  reverses_transaction_id TEXT REFERENCES financial_transactions(id) ON DELETE SET NULL,
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lead_events (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  provider TEXT NOT NULL,
  external_event_id TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'RECEIVED',
  error TEXT,
  lead_id TEXT REFERENCES contact_requests(id) ON DELETE SET NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  UNIQUE(provider, external_event_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  actor_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  before_data JSONB,
  after_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  contact_request_id TEXT NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL DEFAULT 'ADMIN' CHECK (sender_type IN ('CONTACT', 'ADMIN')),
  channel TEXT NOT NULL DEFAULT 'NOTE' CHECK (channel IN ('EMAIL', 'NOTE')),
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'SENT' CHECK (status IN ('SENT', 'FAILED')),
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE freelancers ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_freelancers ENABLE ROW LEVEL SECURITY;
ALTER TABLE payout_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_contact_requests_lead_stage ON contact_requests(lead_stage);
CREATE INDEX IF NOT EXISTS idx_contact_requests_source ON contact_requests(source);
CREATE INDEX IF NOT EXISTS idx_contact_requests_campaign_id ON contact_requests(campaign_id);
CREATE INDEX IF NOT EXISTS idx_client_projects_status ON client_projects(status);
CREATE INDEX IF NOT EXISTS idx_client_projects_lead_id ON client_projects(lead_id);
CREATE INDEX IF NOT EXISTS idx_project_documents_project_id ON project_documents(project_id);
CREATE INDEX IF NOT EXISTS idx_financial_transactions_occurred_on ON financial_transactions(occurred_on DESC);
CREATE INDEX IF NOT EXISTS idx_financial_transactions_project_id ON financial_transactions(project_id);
CREATE INDEX IF NOT EXISTS idx_financial_transactions_campaign_id ON financial_transactions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_lead_events_provider_event ON lead_events(provider, external_event_id);
CREATE INDEX IF NOT EXISTS idx_contact_messages_request_id ON contact_messages(contact_request_id, created_at ASC);

-- Compatibility backfill for the existing contact-request workflow.
UPDATE contact_requests
SET lead_stage = CASE status::text
  WHEN 'NEW' THEN 'NEW'::lead_stage
  WHEN 'CONTACTED' THEN 'CONTACTED'::lead_stage
  WHEN 'IN_DISCUSSION' THEN 'QUALIFIED'::lead_stage
  WHEN 'CLOSED' THEN 'CLOSED'::lead_stage
  ELSE 'NEW'::lead_stage
END
WHERE lead_stage = 'NEW'::lead_stage;

-- Ask PostgREST to refresh its exposed schema immediately after this migration.
NOTIFY pgrst, 'reload schema';
