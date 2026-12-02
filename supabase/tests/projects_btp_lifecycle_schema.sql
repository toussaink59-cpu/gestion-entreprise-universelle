-- Run manually against the LOCAL database after applying the lifecycle migration.
-- This is a read-only schema/security smoke test; no project or event rows are created.

DO $test$
DECLARE
  v_rls_delays boolean;
  v_rls_force boolean;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'projects' AND column_name = 'contract_issued_at'
  ) THEN RAISE EXCEPTION 'Missing projects.contract_issued_at'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'projects' AND column_name = 'notification_received_at'
  ) THEN RAISE EXCEPTION 'Missing projects.notification_received_at'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'projects' AND column_name = 'expected_start_date'
  ) THEN RAISE EXCEPTION 'Missing projects.expected_start_date'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'projects' AND column_name = 'actual_start_date'
  ) THEN RAISE EXCEPTION 'Missing projects.actual_start_date'; END IF;
  IF to_regclass('public.project_start_delay_events') IS NULL THEN
    RAISE EXCEPTION 'Missing project_start_delay_events';
  END IF;
  IF to_regclass('public.project_force_majeure_events') IS NULL THEN
    RAISE EXCEPTION 'Missing project_force_majeure_events';
  END IF;

  SELECT c.relrowsecurity INTO v_rls_delays
  FROM pg_class c WHERE c.oid = 'public.project_start_delay_events'::regclass;
  SELECT c.relrowsecurity INTO v_rls_force
  FROM pg_class c WHERE c.oid = 'public.project_force_majeure_events'::regclass;
  IF NOT v_rls_delays OR NOT v_rls_force THEN
    RAISE EXCEPTION 'RLS is not enabled on both BTP event tables';
  END IF;

  IF NOT has_table_privilege('authenticated', 'public.project_start_delay_events', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.project_start_delay_events', 'INSERT')
     OR has_table_privilege('authenticated', 'public.project_start_delay_events', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.project_start_delay_events', 'DELETE') THEN
    RAISE EXCEPTION 'Unexpected privileges on project_start_delay_events';
  END IF;
  IF NOT has_table_privilege('authenticated', 'public.project_force_majeure_events', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.project_force_majeure_events', 'INSERT')
     OR has_table_privilege('authenticated', 'public.project_force_majeure_events', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.project_force_majeure_events', 'DELETE') THEN
    RAISE EXCEPTION 'Unexpected privileges on project_force_majeure_events';
  END IF;
  IF has_table_privilege('anon', 'public.project_start_delay_events', 'SELECT')
     OR has_table_privilege('anon', 'public.project_force_majeure_events', 'SELECT') THEN
    RAISE EXCEPTION 'anon unexpectedly has access to BTP event tables';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.projects'::regclass
      AND tgname = 'projects_guard_construction_lifecycle'
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'Missing construction lifecycle guard trigger';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.project_start_delay_events'::regclass
      AND tgname = 'project_start_delay_events_validate'
      AND NOT tgisinternal
  ) OR NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.project_start_delay_events'::regclass
      AND tgname = 'project_start_delay_events_apply'
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'Missing atomic postponement history/update triggers';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.project_force_majeure_events'::regclass
      AND tgname = 'project_force_majeure_events_validate'
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'Missing force majeure date validation trigger';
  END IF;

  IF to_regprocedure('public.record_project_start_postponement(uuid,uuid,date,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'Unexpected public postponement RPC remains exposed';
  END IF;
  IF has_function_privilege('authenticated', 'app.validate_project_start_delay_event()', 'EXECUTE')
     OR has_function_privilege('anon', 'app.validate_project_start_delay_event()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'app.apply_project_start_delay_event()', 'EXECUTE')
     OR has_function_privilege('anon', 'app.apply_project_start_delay_event()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'app.validate_project_force_majeure_event()', 'EXECUTE')
     OR has_function_privilege('anon', 'app.validate_project_force_majeure_event()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'app.guard_construction_project_lifecycle()', 'EXECUTE')
     OR has_function_privilege('anon', 'app.guard_construction_project_lifecycle()', 'EXECUTE') THEN
    RAISE EXCEPTION 'Trigger functions are directly executable by API roles';
  END IF;

  RAISE NOTICE 'PASS: BTP lifecycle columns, append-only tables, RLS grants, invoker triggers and manual-start guard are present.';
END;
$test$;
