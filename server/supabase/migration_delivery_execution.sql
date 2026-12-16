-- Qodily — Project execution foundation
-- Additive migration. Run after migration_delivery_proposals.sql.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'phase_status') THEN
    CREATE TYPE phase_status AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'INTERNAL_REVIEW', 'CLIENT_REVIEW', 'REVISION_REQUESTED', 'APPROVED', 'COMPLETED', 'BLOCKED', 'ON_HOLD', 'CANCELLED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'deliverable_status') THEN
    CREATE TYPE deliverable_status AS ENUM ('DRAFT', 'INTERNAL_REVIEW', 'READY_FOR_CLIENT', 'CLIENT_REVIEW', 'CHANGES_REQUESTED', 'RESUBMITTED', 'ACCEPTED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'task_status') THEN
    CREATE TYPE task_status AS ENUM ('BACKLOG', 'AVAILABLE', 'ASSIGNED', 'IN_PROGRESS', 'INTERNAL_REVIEW', 'CHANGES_REQUESTED', 'DONE', 'BLOCKED', 'ON_HOLD', 'CANCELLED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'task_priority') THEN
    CREATE TYPE task_priority AS ENUM ('MUST_HAVE', 'SHOULD_HAVE', 'NICE_TO_HAVE');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS project_phases (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  proposal_phase_id TEXT REFERENCES proposal_phases(id) ON DELETE SET NULL,
  phase_number INTEGER NOT NULL CHECK (phase_number > 0),
  name TEXT NOT NULL,
  objective TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  status phase_status NOT NULL DEFAULT 'NOT_STARTED',
  progress_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  price_dzd NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (price_dzd >= 0),
  starts_at DATE,
  due_at DATE,
  approved_at TIMESTAMPTZ,
  approved_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  approval_evidence TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(project_id, phase_number)
);

CREATE TABLE IF NOT EXISTS project_deliverables (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  phase_id TEXT NOT NULL REFERENCES project_phases(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  output_format TEXT NOT NULL DEFAULT '',
  acceptance_criteria JSONB NOT NULL DEFAULT '[]',
  client_inputs JSONB NOT NULL DEFAULT '[]',
  required BOOLEAN NOT NULL DEFAULT true,
  status deliverable_status NOT NULL DEFAULT 'DRAFT',
  current_version INTEGER NOT NULL DEFAULT 1 CHECK (current_version > 0),
  client_notes TEXT NOT NULL DEFAULT '',
  accepted_at TIMESTAMPTZ,
  accepted_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_tasks (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
  phase_id TEXT NOT NULL REFERENCES project_phases(id) ON DELETE CASCADE,
  deliverable_id TEXT REFERENCES project_deliverables(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  task_type TEXT NOT NULL DEFAULT 'GENERAL',
  priority task_priority NOT NULL DEFAULT 'SHOULD_HAVE',
  status task_status NOT NULL DEFAULT 'BACKLOG',
  assignee_id TEXT REFERENCES freelancers(id) ON DELETE SET NULL,
  target_at DATE,
  weight NUMERIC(8,2) NOT NULL DEFAULT 1 CHECK (weight > 0),
  dependencies JSONB NOT NULL DEFAULT '[]',
  acceptance_criteria JSONB NOT NULL DEFAULT '[]',
  blocker_reason TEXT,
  completion_summary TEXT,
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE project_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_tasks ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_project_phases_project_id ON project_phases(project_id, phase_number);
CREATE INDEX IF NOT EXISTS idx_project_phases_status ON project_phases(status);
CREATE INDEX IF NOT EXISTS idx_project_deliverables_phase_id ON project_deliverables(phase_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_project_id ON project_tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_phase_id ON project_tasks(phase_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_assignee_id ON project_tasks(assignee_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_status ON project_tasks(status);

NOTIFY pgrst, 'reload schema';
