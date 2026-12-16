-- Qodily — delivery controls: approvals, change control, finance, closeout and support
-- Additive migration. Run after migration_delivery_execution.sql.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'project_change_status') THEN
    CREATE TYPE project_change_status AS ENUM ('IMPACT_ASSESSMENT', 'PROPOSED', 'APPROVED', 'REJECTED', 'IMPLEMENTING', 'COMPLETED', 'CANCELLED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'project_payment_milestone_status') THEN
    CREATE TYPE project_payment_milestone_status AS ENUM ('SCHEDULED', 'DUE', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'WAIVED', 'CANCELLED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'project_payment_transaction_status') THEN
    CREATE TYPE project_payment_transaction_status AS ENUM ('RECORDED', 'VERIFIED', 'REVERSED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'project_support_status') THEN
    CREATE TYPE project_support_status AS ENUM ('SUBMITTED', 'TRIAGED', 'ACCEPTED_UNDER_WARRANTY', 'QUOTED_SEPARATELY', 'IN_PROGRESS', 'RESOLVED', 'CLIENT_CONFIRMED');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS project_deliverable_versions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  deliverable_id TEXT NOT NULL REFERENCES project_deliverables(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL CHECK (version_number > 0),
  summary TEXT NOT NULL DEFAULT '',
  file_urls JSONB NOT NULL DEFAULT '[]',
  submitted_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(deliverable_id, version_number)
);

CREATE TABLE IF NOT EXISTS project_deliverable_approvals (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  deliverable_id TEXT NOT NULL REFERENCES project_deliverables(id) ON DELETE CASCADE,
  version_id TEXT REFERENCES project_deliverable_versions(id) ON DELETE SET NULL,
  decision TEXT NOT NULL CHECK (decision IN ('INTERNAL_APPROVED', 'INTERNAL_CHANGES', 'CLIENT_ACCEPTED', 'CLIENT_CHANGES')),
  actor_name TEXT NOT NULL DEFAULT '',
  actor_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  channel TEXT NOT NULL DEFAULT 'dashboard',
  notes TEXT NOT NULL DEFAULT '',
  evidence TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_change_requests (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  phase_id TEXT REFERENCES project_phases(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'NORMAL' CHECK (kind IN ('NORMAL', 'MAJOR_ARCHITECTURE')),
  status project_change_status NOT NULL DEFAULT 'IMPACT_ASSESSMENT',
  impact_summary TEXT NOT NULL DEFAULT '',
  price_impact_dzd NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (price_impact_dzd >= 0),
  timeline_impact_days INTEGER NOT NULL DEFAULT 0,
  warranty_impact TEXT NOT NULL DEFAULT '',
  requested_by TEXT NOT NULL DEFAULT '',
  approved_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_meetings (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  phase_id TEXT REFERENCES project_phases(id) ON DELETE SET NULL,
  task_id TEXT REFERENCES project_tasks(id) ON DELETE SET NULL,
  meeting_at TIMESTAMPTZ NOT NULL,
  meeting_type TEXT NOT NULL CHECK (meeting_type IN ('ONLINE', 'IN_PERSON')),
  location_or_link TEXT NOT NULL DEFAULT '',
  participants JSONB NOT NULL DEFAULT '[]',
  agenda TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  decisions JSONB NOT NULL DEFAULT '[]',
  action_items JSONB NOT NULL DEFAULT '[]',
  follow_up_at TIMESTAMPTZ,
  attachments JSONB NOT NULL DEFAULT '[]',
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_communications (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  phase_id TEXT REFERENCES project_phases(id) ON DELETE SET NULL,
  task_id TEXT REFERENCES project_tasks(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('EMAIL', 'PHONE', 'DASHBOARD', 'WHATSAPP', 'OTHER')),
  communicated_at TIMESTAMPTZ NOT NULL,
  sender TEXT NOT NULL DEFAULT '',
  recipients JSONB NOT NULL DEFAULT '[]',
  summary TEXT NOT NULL DEFAULT '',
  exact_request TEXT NOT NULL DEFAULT '',
  response_status TEXT NOT NULL DEFAULT 'OPEN' CHECK (response_status IN ('OPEN', 'RESPONDED', 'CLOSED')),
  owner_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  follow_up_at TIMESTAMPTZ,
  attachments JSONB NOT NULL DEFAULT '[]',
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_decisions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  phase_id TEXT REFERENCES project_phases(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  context TEXT NOT NULL DEFAULT '',
  options JSONB NOT NULL DEFAULT '[]',
  decision TEXT NOT NULL DEFAULT '',
  approver TEXT NOT NULL DEFAULT '',
  decided_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  impact TEXT NOT NULL DEFAULT '',
  evidence TEXT,
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_delays (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  phase_id TEXT REFERENCES project_phases(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  owner_type TEXT NOT NULL CHECK (owner_type IN ('CLIENT', 'QODILY', 'THIRD_PARTY')),
  days INTEGER NOT NULL DEFAULT 0 CHECK (days >= 0),
  original_target DATE,
  revised_target DATE,
  source_type TEXT,
  source_id TEXT,
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_payment_milestones (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  phase_id TEXT REFERENCES project_phases(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  amount_dzd NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount_dzd >= 0),
  target_date DATE,
  trigger_condition TEXT NOT NULL DEFAULT '',
  status project_payment_milestone_status NOT NULL DEFAULT 'SCHEDULED',
  invoice_reference TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_payment_transactions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  milestone_id TEXT REFERENCES project_payment_milestones(id) ON DELETE SET NULL,
  amount_dzd NUMERIC(12,2) NOT NULL CHECK (amount_dzd > 0),
  paid_at DATE NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('CASH', 'MOBILE', 'BANK_TRANSFER', 'OTHER')),
  reference TEXT,
  proof_url TEXT,
  note TEXT NOT NULL DEFAULT '',
  status project_payment_transaction_status NOT NULL DEFAULT 'RECORDED',
  recorded_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  verified_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  edit_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_closeouts (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL UNIQUE REFERENCES client_projects(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'FINAL_REVIEW' CHECK (status IN ('FINAL_REVIEW', 'AWAITING_CLIENT_APPROVAL', 'AWAITING_FINAL_PAYMENT', 'HANDOVER', 'CLOSED', 'ARCHIVED')),
  final_approval_at TIMESTAMPTZ,
  final_approval_evidence TEXT,
  final_payment_verified_at TIMESTAMPTZ,
  handover_notes TEXT NOT NULL DEFAULT '',
  final_meeting_id TEXT REFERENCES project_meetings(id) ON DELETE SET NULL,
  warranty_confirmed BOOLEAN NOT NULL DEFAULT false,
  case_study_permission BOOLEAN NOT NULL DEFAULT false,
  open_change_requests_resolved BOOLEAN NOT NULL DEFAULT false,
  final_report_url TEXT,
  closed_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_support_requests (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status project_support_status NOT NULL DEFAULT 'SUBMITTED',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  warranty_eligible BOOLEAN,
  warranty_reason TEXT NOT NULL DEFAULT '',
  response_target_at TIMESTAMPTZ,
  resolution_target_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  notes TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE project_deliverable_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_deliverable_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_delays ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_payment_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_closeouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_support_requests ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_project_deliverable_versions_deliverable ON project_deliverable_versions(deliverable_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_project_deliverable_approvals_deliverable ON project_deliverable_approvals(deliverable_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_change_requests_project ON project_change_requests(project_id, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_meetings_project ON project_meetings(project_id, meeting_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_communications_project ON project_communications(project_id, communicated_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_decisions_project ON project_decisions(project_id, decided_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_delays_project ON project_delays(project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_payment_milestones_project ON project_payment_milestones(project_id, target_date);
CREATE INDEX IF NOT EXISTS idx_project_payment_transactions_project ON project_payment_transactions(project_id, paid_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_support_requests_project ON project_support_requests(project_id, submitted_at DESC);

NOTIFY pgrst, 'reload schema';
