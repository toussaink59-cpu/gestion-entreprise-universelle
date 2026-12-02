-- PolyGest — first BTP contract lifecycle slice.
-- Additive only: preserves existing project dates, budgets, tasks and records.
-- Apply to the LOCAL Supabase database only after reviewing the migration.

ALTER TABLE public.projects
  ADD COLUMN contract_issued_at date,
  ADD COLUMN notification_received_at date,
  ADD COLUMN expected_start_date date,
  ADD COLUMN actual_start_date date,
  ADD COLUMN actual_start_confirmed_at timestamptz,
  ADD COLUMN actual_start_confirmed_by uuid
    REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_btp_notification_dates_check
    CHECK (
      project_type <> 'construction'
      OR notification_received_at IS NULL
      OR (
        contract_issued_at IS NOT NULL
        AND notification_received_at >= contract_issued_at
        AND start_date IS NOT NULL
        AND due_date IS NOT NULL
        AND expected_start_date IS NOT NULL
        AND expected_start_date >= start_date
      )
    ),
  ADD CONSTRAINT projects_btp_expected_start_requires_notice_check
    CHECK (
      project_type <> 'construction'
      OR expected_start_date IS NULL
      OR notification_received_at IS NOT NULL
    ),
  ADD CONSTRAINT projects_btp_actual_start_requires_notice_check
    CHECK (
      project_type <> 'construction'
      OR (
        (actual_start_date IS NULL
          AND actual_start_confirmed_at IS NULL
          AND actual_start_confirmed_by IS NULL)
        OR
        (actual_start_date IS NOT NULL
          AND notification_received_at IS NOT NULL
          AND actual_start_confirmed_at IS NOT NULL)
      )
    );

COMMENT ON COLUMN public.projects.contract_issued_at IS
  'Date the BTP contract was issued to the company.';
COMMENT ON COLUMN public.projects.notification_received_at IS
  'Date the formal start notification was received. start_date and due_date preserve the dates written in that notice.';
COMMENT ON COLUMN public.projects.expected_start_date IS
  'Current expected BTP start date after postponements; the original notified date remains in start_date.';
COMMENT ON COLUMN public.projects.actual_start_date IS
  'Actual work start date, entered only after an explicit user confirmation.';

-- Protect the first notice dates and require an explicit, attributable start confirmation.
-- This trigger never starts a project based on the calendar date.
CREATE OR REPLACE FUNCTION app.guard_construction_project_lifecycle()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
BEGIN
  IF NEW.project_type <> 'construction' THEN
    RETURN NEW;
  END IF;

  IF NEW.contract_issued_at IS NOT NULL
     AND NEW.contract_issued_at > CURRENT_DATE THEN
    RAISE EXCEPTION 'contract issue date cannot be in the future'
      USING ERRCODE = '23514';
  END IF;

  IF NEW.notification_received_at IS NOT NULL THEN
    IF NEW.contract_issued_at IS NULL
       OR NEW.notification_received_at < NEW.contract_issued_at
       OR NEW.notification_received_at > CURRENT_DATE
       OR NEW.start_date IS NULL
       OR NEW.due_date IS NULL
       OR NEW.due_date < NEW.start_date
       OR NEW.expected_start_date IS NULL
       OR NEW.expected_start_date < NEW.start_date THEN
      RAISE EXCEPTION 'formal notification dates are incomplete or invalid'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.notification_received_at IS NOT NULL
       AND (
         NEW.contract_issued_at IS DISTINCT FROM OLD.contract_issued_at
         OR NEW.notification_received_at IS DISTINCT FROM OLD.notification_received_at
         OR NEW.start_date IS DISTINCT FROM OLD.start_date
         OR NEW.due_date IS DISTINCT FROM OLD.due_date
       ) THEN
      RAISE EXCEPTION 'original contract and notification dates are immutable once the notice is recorded'
        USING ERRCODE = '23514';
    END IF;

    IF OLD.actual_start_date IS NOT NULL
       AND (
         NEW.actual_start_date IS DISTINCT FROM OLD.actual_start_date
         OR NEW.actual_start_confirmed_at IS DISTINCT FROM OLD.actual_start_confirmed_at
         OR (
           NEW.actual_start_confirmed_by IS DISTINCT FROM OLD.actual_start_confirmed_by
           AND NOT (
             OLD.actual_start_confirmed_by IS NOT NULL
             AND NEW.actual_start_confirmed_by IS NULL
             AND pg_trigger_depth() >= 2
           )
         )
       ) THEN
      RAISE EXCEPTION 'actual start confirmation is immutable once recorded'
        USING ERRCODE = '23514';
    END IF;

    IF NEW.expected_start_date IS DISTINCT FROM OLD.expected_start_date
       AND pg_trigger_depth() < 2
       AND NOT (
         OLD.notification_received_at IS NULL
         AND NEW.notification_received_at IS NOT NULL
         AND NEW.expected_start_date IS NOT DISTINCT FROM NEW.start_date
       ) THEN
      RAISE EXCEPTION 'expected start date can only be changed by recording a postponement event'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  IF NEW.actual_start_date IS NULL THEN
    IF NEW.actual_start_confirmed_at IS NOT NULL
       OR NEW.actual_start_confirmed_by IS NOT NULL THEN
      RAISE EXCEPTION 'actual start confirmation metadata requires an actual start date'
        USING ERRCODE = '23514';
    END IF;
  ELSE
    IF NEW.notification_received_at IS NULL
       OR NEW.actual_start_confirmed_at IS NULL
       OR NEW.actual_start_date > CURRENT_DATE
       OR COALESCE(NEW.expected_start_date, NEW.start_date) IS NULL
       OR NEW.actual_start_date < COALESCE(NEW.expected_start_date, NEW.start_date) THEN
      RAISE EXCEPTION 'actual start confirmation details are incomplete or invalid'
        USING ERRCODE = '23514';
    END IF;

    IF NEW.actual_start_confirmed_by IS NULL THEN
      IF TG_OP <> 'UPDATE' THEN
        RAISE EXCEPTION 'actual start confirmation actor is required'
          USING ERRCODE = '23514';
      ELSIF OLD.actual_start_date IS NULL THEN
        RAISE EXCEPTION 'actual start confirmation actor is required'
          USING ERRCODE = '23514';
      ELSIF OLD.actual_start_confirmed_by IS NOT NULL
         AND pg_trigger_depth() < 2 THEN
        RAISE EXCEPTION 'actual start confirmation actor is required'
          USING ERRCODE = '23514';
      END IF;
    END IF;

    IF TG_OP = 'INSERT' THEN
      RAISE EXCEPTION 'actual start can only be recorded through a post-creation confirmation'
        USING ERRCODE = '23514';
    ELSIF OLD.actual_start_date IS NULL THEN
      IF NEW.status <> 'active'
         OR NEW.actual_start_confirmed_by IS DISTINCT FROM (SELECT auth.uid())
         OR COALESCE(NEW.expected_start_date, NEW.start_date) IS NULL
         OR CURRENT_DATE < COALESCE(NEW.expected_start_date, NEW.start_date) THEN
        RAISE EXCEPTION 'actual start must be explicitly confirmed by the current user on or after the expected start date'
          USING ERRCODE = '23514';
      END IF;
    END IF;
  END IF;

  IF NEW.status = 'active' AND NEW.actual_start_date IS NULL THEN
    IF TG_OP = 'INSERT' THEN
      RAISE EXCEPTION 'construction project start must be explicitly confirmed'
        USING ERRCODE = '23514';
    ELSIF OLD.status IS DISTINCT FROM 'active' THEN
      RAISE EXCEPTION 'construction project start must be explicitly confirmed'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION app.guard_construction_project_lifecycle()
  FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS projects_guard_construction_start_confirmation ON public.projects;
DROP TRIGGER IF EXISTS projects_guard_construction_lifecycle ON public.projects;
CREATE TRIGGER projects_guard_construction_lifecycle
BEFORE INSERT OR UPDATE OF
  status,
  contract_issued_at,
  notification_received_at,
  start_date,
  due_date,
  expected_start_date,
  actual_start_date,
  actual_start_confirmed_at,
  actual_start_confirmed_by
ON public.projects
FOR EACH ROW
EXECUTE FUNCTION app.guard_construction_project_lifecycle();

-- Append-only history for each postponement of the expected start date.
CREATE TABLE public.project_start_delay_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  project_id uuid NOT NULL,
  previous_expected_start_date date NOT NULL,
  new_expected_start_date date NOT NULL,
  reason text NOT NULL,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT project_start_delay_events_project_company_fk
    FOREIGN KEY (project_id, company_id)
    REFERENCES public.projects(id, company_id)
    ON DELETE CASCADE,
  CONSTRAINT project_start_delay_events_dates_check
    CHECK (new_expected_start_date > previous_expected_start_date),
  CONSTRAINT project_start_delay_events_reason_check
    CHECK (char_length(btrim(reason)) BETWEEN 10 AND 2000)
);

CREATE INDEX project_start_delay_events_project_created_idx
  ON public.project_start_delay_events (company_id, project_id, created_at DESC);

COMMENT ON TABLE public.project_start_delay_events IS
  'Append-only record of BTP start postponements. The originally notified start date stays on projects.start_date.';

-- Force majeure record and explanatory-letter metadata. No response-tracking fields are stored.
CREATE TABLE public.project_force_majeure_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  project_id uuid NOT NULL,
  event_date date NOT NULL,
  description text NOT NULL,
  work_impact text NOT NULL,
  letter_sent_at date NOT NULL,
  letter_recipient text NOT NULL,
  letter_reference text,
  letter_summary text,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT project_force_majeure_events_project_company_fk
    FOREIGN KEY (project_id, company_id)
    REFERENCES public.projects(id, company_id)
    ON DELETE CASCADE,
  CONSTRAINT project_force_majeure_events_dates_check
    CHECK (letter_sent_at >= event_date),
  CONSTRAINT project_force_majeure_events_description_check
    CHECK (char_length(btrim(description)) BETWEEN 10 AND 3000),
  CONSTRAINT project_force_majeure_events_impact_check
    CHECK (char_length(btrim(work_impact)) BETWEEN 10 AND 3000),
  CONSTRAINT project_force_majeure_events_recipient_check
    CHECK (char_length(btrim(letter_recipient)) BETWEEN 2 AND 160),
  CONSTRAINT project_force_majeure_events_reference_check
    CHECK (letter_reference IS NULL OR char_length(letter_reference) <= 120),
  CONSTRAINT project_force_majeure_events_letter_summary_check
    CHECK (letter_summary IS NULL OR char_length(letter_summary) <= 3000)
);

CREATE INDEX project_force_majeure_events_project_created_idx
  ON public.project_force_majeure_events (company_id, project_id, created_at DESC);

COMMENT ON TABLE public.project_force_majeure_events IS
  'BTP force majeure events and explanatory-letter details; correspondence replies are intentionally not tracked.';

CREATE OR REPLACE FUNCTION app.validate_project_force_majeure_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_notification_received_at date;
BEGIN
  IF NEW.created_by IS DISTINCT FROM (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'authenticated actor required for a force majeure record'
      USING ERRCODE = '42501';
  END IF;

  SELECT p.notification_received_at
  INTO v_notification_received_at
  FROM public.projects p
  WHERE p.id = NEW.project_id
    AND p.company_id = NEW.company_id
    AND p.project_type = 'construction';

  IF NOT FOUND OR v_notification_received_at IS NULL
     OR NEW.event_date < v_notification_received_at
     OR NEW.event_date > CURRENT_DATE
     OR NEW.letter_sent_at > CURRENT_DATE
     OR NEW.letter_sent_at < NEW.event_date THEN
    RAISE EXCEPTION 'force majeure and letter dates are invalid for this contract lifecycle'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION app.validate_project_force_majeure_event()
  FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS project_force_majeure_events_validate ON public.project_force_majeure_events;
CREATE TRIGGER project_force_majeure_events_validate
BEFORE INSERT ON public.project_force_majeure_events
FOR EACH ROW
EXECUTE FUNCTION app.validate_project_force_majeure_event();

-- Tables are exposed only to authenticated users through narrow grants plus RLS.
ALTER TABLE public.project_start_delay_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_force_majeure_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.project_start_delay_events
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.project_force_majeure_events
  FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT ON TABLE public.project_start_delay_events TO authenticated;
GRANT SELECT, INSERT ON TABLE public.project_force_majeure_events TO authenticated;

CREATE POLICY project_start_delay_events_select
ON public.project_start_delay_events
FOR SELECT
TO authenticated
USING (
  app.has_permission(company_id, 'projects', 'read')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_start_delay_events.project_id
      AND p.company_id = project_start_delay_events.company_id
      AND p.project_type = 'construction'
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
);

CREATE POLICY project_start_delay_events_insert
ON public.project_start_delay_events
FOR INSERT
TO authenticated
WITH CHECK (
  created_by = (SELECT auth.uid())
  AND app.has_permission(company_id, 'projects', 'update')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_start_delay_events.project_id
      AND p.company_id = project_start_delay_events.company_id
      AND p.project_type = 'construction'
      AND p.notification_received_at IS NOT NULL
      AND p.actual_start_date IS NULL
      AND COALESCE(p.expected_start_date, p.start_date) = project_start_delay_events.previous_expected_start_date
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
);

CREATE POLICY project_force_majeure_events_select
ON public.project_force_majeure_events
FOR SELECT
TO authenticated
USING (
  app.has_permission(company_id, 'projects', 'read')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_force_majeure_events.project_id
      AND p.company_id = project_force_majeure_events.company_id
      AND p.project_type = 'construction'
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
);

CREATE POLICY project_force_majeure_events_insert
ON public.project_force_majeure_events
FOR INSERT
TO authenticated
WITH CHECK (
  created_by = (SELECT auth.uid())
  AND app.has_permission(company_id, 'projects', 'update')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_force_majeure_events.project_id
      AND p.company_id = project_force_majeure_events.company_id
      AND p.project_type = 'construction'
      AND p.notification_received_at IS NOT NULL
      AND p.actual_start_date IS NULL
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
);

-- An append-only history INSERT applies the expected-date change atomically.
-- Both trigger functions are SECURITY INVOKER: project UPDATE RLS still applies.
CREATE OR REPLACE FUNCTION app.validate_project_start_delay_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_project record;
BEGIN
  IF (SELECT auth.uid()) IS NULL
     OR NEW.created_by IS DISTINCT FROM (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'authenticated actor required for a postponement'
      USING ERRCODE = '42501';
  END IF;

  SELECT
    p.project_type,
    p.notification_received_at,
    p.actual_start_date,
    COALESCE(p.expected_start_date, p.start_date) AS current_expected_start_date
  INTO v_project
  FROM public.projects p
  WHERE p.id = NEW.project_id
    AND p.company_id = NEW.company_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'construction project unavailable'
      USING ERRCODE = 'P0001';
  END IF;
  IF v_project.project_type <> 'construction' THEN
    RAISE EXCEPTION 'construction project unavailable'
      USING ERRCODE = 'P0001';
  END IF;
  IF v_project.notification_received_at IS NULL THEN
    RAISE EXCEPTION 'formal start notice is required'
      USING ERRCODE = 'P0001';
  END IF;
  IF v_project.actual_start_date IS NOT NULL THEN
    RAISE EXCEPTION 'project has already started'
      USING ERRCODE = 'P0001';
  END IF;
  IF v_project.current_expected_start_date IS NULL
     OR NEW.previous_expected_start_date IS DISTINCT FROM v_project.current_expected_start_date
     OR NEW.new_expected_start_date <= v_project.current_expected_start_date
     OR NEW.new_expected_start_date <= CURRENT_DATE
     OR char_length(btrim(NEW.reason)) NOT BETWEEN 10 AND 2000 THEN
    RAISE EXCEPTION 'postponement details do not match the current schedule'
      USING ERRCODE = '22023';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION app.apply_project_start_delay_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
BEGIN
  UPDATE public.projects p
  SET expected_start_date = NEW.new_expected_start_date,
      updated_by = NEW.created_by,
      updated_at = now()
  WHERE p.id = NEW.project_id
    AND p.company_id = NEW.company_id
    AND COALESCE(p.expected_start_date, p.start_date) = NEW.previous_expected_start_date
    AND p.actual_start_date IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'project schedule changed while recording the postponement'
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION app.validate_project_start_delay_event()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION app.apply_project_start_delay_event()
  FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS project_start_delay_events_validate ON public.project_start_delay_events;
CREATE TRIGGER project_start_delay_events_validate
BEFORE INSERT ON public.project_start_delay_events
FOR EACH ROW
EXECUTE FUNCTION app.validate_project_start_delay_event();

DROP TRIGGER IF EXISTS project_start_delay_events_apply ON public.project_start_delay_events;
CREATE TRIGGER project_start_delay_events_apply
AFTER INSERT ON public.project_start_delay_events
FOR EACH ROW
EXECUTE FUNCTION app.apply_project_start_delay_event();
