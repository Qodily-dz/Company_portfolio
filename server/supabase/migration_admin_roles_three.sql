-- Restrict new and updated accounts to the three active workspace roles.
-- The legacy FOUNDER enum label remains for historical compatibility, but
-- cannot be stored on an account after this migration.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'admin_users_active_role_check'
  ) THEN
    ALTER TABLE public.admin_users
      ADD CONSTRAINT admin_users_active_role_check
      CHECK (role IN ('ADMIN'::admin_role, 'EDITOR'::admin_role, 'FREELANCER'::admin_role));
  END IF;
END $$;
