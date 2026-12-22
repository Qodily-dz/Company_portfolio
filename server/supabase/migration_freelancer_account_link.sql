-- A freelancer's delivery record belongs to one login account, independently
-- of either record's email address. Deleting the login preserves delivery and
-- payout history while removing dashboard access.
ALTER TABLE public.freelancers
  ADD COLUMN IF NOT EXISTS account_user_id TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'freelancers_account_user_id_fkey'
      AND conrelid = 'public.freelancers'::regclass
  ) THEN
    ALTER TABLE public.freelancers
      ADD CONSTRAINT freelancers_account_user_id_fkey
      FOREIGN KEY (account_user_id) REFERENCES public.admin_users(id)
      ON DELETE SET NULL;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS freelancers_account_user_id_unique
  ON public.freelancers(account_user_id)
  WHERE account_user_id IS NOT NULL;

-- Link only unambiguous one-to-one matches during migration. Never guess from
-- names or assign a freelancer's projects to a possibly different account.
WITH candidate_links AS (
  SELECT f.id AS freelancer_id, u.id AS account_id,
         count(*) OVER (PARTITION BY f.id) AS account_matches,
         count(*) OVER (PARTITION BY u.id) AS profile_matches
  FROM public.freelancers f
  JOIN public.admin_users u
    ON lower(btrim(f.email)) = lower(btrim(u.email))
  WHERE f.account_user_id IS NULL
    AND nullif(btrim(f.email), '') IS NOT NULL
    AND u.role = 'FREELANCER'
)
UPDATE public.freelancers f
SET account_user_id = match.account_id
FROM candidate_links match
WHERE f.id = match.freelancer_id
  AND match.account_matches = 1
  AND match.profile_matches = 1
  AND NOT EXISTS (
    SELECT 1 FROM public.freelancers linked
    WHERE linked.account_user_id = match.account_id
  );
