-- Atomic cancellation for client projects.
-- Run after migration_operations.sql and migration_delivery_execution.sql.

CREATE OR REPLACE FUNCTION public.cancel_client_project(
  p_project_id TEXT,
  p_actor_id TEXT
)
RETURNS public.client_projects
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project public.client_projects%ROWTYPE;
  v_before public.client_projects%ROWTYPE;
  v_unlinked_count INTEGER;
BEGIN
  SELECT * INTO v_project
  FROM public.client_projects
  WHERE id = p_project_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Client project not found';
  END IF;

  v_before := v_project;

  IF v_project.status <> 'CANCELLED'::delivery_project_status THEN
    UPDATE public.project_tasks
    SET status = 'CANCELLED'::task_status,
        assignee_id = NULL,
        updated_at = now()
    WHERE project_id = p_project_id;

    DELETE FROM public.project_freelancers
    WHERE project_id = p_project_id;
    GET DIAGNOSTICS v_unlinked_count = ROW_COUNT;

    UPDATE public.client_projects
    SET status = 'CANCELLED'::delivery_project_status,
        updated_at = now()
    WHERE id = p_project_id
    RETURNING * INTO v_project;

    INSERT INTO public.audit_logs(actor_id, entity_type, entity_id, action, before_data, after_data)
    VALUES (
      p_actor_id,
      'client_project',
      p_project_id,
      'cancelled',
      to_jsonb(v_before),
      to_jsonb(v_project) || jsonb_build_object('unlinked_freelancers', v_unlinked_count)
    );
  END IF;

  RETURN v_project;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_client_project(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_client_project(TEXT, TEXT) TO service_role;
