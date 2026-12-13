-- QODILY-DZ — Finance ledger compatibility migration
-- Run after migration_operations.sql in the Supabase SQL Editor.
-- This is intentionally idempotent so it can be safely re-run.

DO $$
BEGIN
  IF to_regclass('public.financial_transactions') IS NULL THEN
    RAISE EXCEPTION 'financial_transactions is missing. Run migration_operations.sql first.';
  END IF;
END $$;

-- Fields used by the finance form and project/campaign context.
ALTER TABLE financial_transactions
  ADD COLUMN IF NOT EXISTS status financial_status NOT NULL DEFAULT 'SETTLED',
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'EUR',
  ADD COLUMN IF NOT EXISTS occurred_on DATE NOT NULL DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS project_id TEXT REFERENCES client_projects(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS campaign_id TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS freelancer_id TEXT REFERENCES freelancers(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS external_reference TEXT,
  ADD COLUMN IF NOT EXISTS reverses_transaction_id TEXT REFERENCES financial_transactions(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_financial_transactions_occurred_on
  ON financial_transactions(occurred_on DESC);

CREATE INDEX IF NOT EXISTS idx_financial_transactions_project_id
  ON financial_transactions(project_id);

CREATE INDEX IF NOT EXISTS idx_financial_transactions_campaign_id
  ON financial_transactions(campaign_id);

ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;

-- Refresh PostgREST's schema cache immediately after the migration.
NOTIFY pgrst, 'reload schema';
