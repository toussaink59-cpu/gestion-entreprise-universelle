
-- ============================================================================
-- PolyGest V1 - Shared Projects, Tasks and Budgets
-- Projects activity: standard projects
-- BTP activity: construction projects (shared project engine)
-- Activities, permissions and subscriptions remain independent.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Activity access helper
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION app.project_activity_enabled(
  p_company_id uuid,
  p_project_type text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT CASE p_project_type
    WHEN 'project' THEN EXISTS (
      SELECT 1
      FROM public.companies c
      WHERE c.id = p_company_id
        AND c.status = 'active'
        AND EXISTS (
          SELECT 1
          FROM public.company_memberships m
          JOIN public.users u ON u.id = m.user_id AND u.status = 'active'
          WHERE m.company_id = c.id
            AND m.user_id = (SELECT auth.uid())
            AND m.status = 'active'
        )
        AND c.activity_codes @> ARRAY['projects']::text[]
    )
    WHEN 'construction' THEN EXISTS (
      SELECT 1
      FROM public.companies c
      WHERE c.id = p_company_id
        AND c.status = 'active'
        AND EXISTS (
          SELECT 1
          FROM public.company_memberships m
          JOIN public.users u ON u.id = m.user_id AND u.status = 'active'
          WHERE m.company_id = c.id
            AND m.user_id = (SELECT auth.uid())
            AND m.status = 'active'
        )
        AND c.activity_codes @> ARRAY['btp']::text[]
    )
    ELSE false
  END;
$function$;

REVOKE ALL ON FUNCTION app.project_activity_enabled(uuid, text)
  FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION app.project_activity_enabled(uuid, text)
  TO authenticated;


-- ----------------------------------------------------------------------------
-- 2. Projects
-- ----------------------------------------------------------------------------

CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  company_id uuid NOT NULL
    REFERENCES public.companies(id) ON DELETE CASCADE,

  name text NOT NULL,
  description text,

  project_type text NOT NULL DEFAULT 'project'
    CHECK (project_type IN ('project', 'construction')),

  status text NOT NULL DEFAULT 'planned'
    CHECK (status IN (
      'draft',
      'planned',
      'active',
      'on_hold',
      'completed',
      'cancelled'
    )),

  priority text NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high', 'urgent')),

  start_date date,
  due_date date,

  progress_percent smallint NOT NULL DEFAULT 0
    CHECK (progress_percent BETWEEN 0 AND 100),

  manager_user_id uuid
    REFERENCES public.users(id) ON DELETE SET NULL,

  created_by uuid DEFAULT auth.uid()
    REFERENCES public.users(id) ON DELETE SET NULL,

  updated_by uuid
    REFERENCES public.users(id) ON DELETE SET NULL,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT projects_name_valid_check
    CHECK (char_length(btrim(name)) BETWEEN 2 AND 160),

  CONSTRAINT projects_description_length_check
    CHECK (description IS NULL OR char_length(description) <= 5000),

  CONSTRAINT projects_dates_valid_check
    CHECK (
      start_date IS NULL
      OR due_date IS NULL
      OR due_date >= start_date
    ),

  CONSTRAINT projects_id_company_unique
    UNIQUE (id, company_id)
);


-- ----------------------------------------------------------------------------
-- 3. Project budgets
-- One summary budget per project.
-- Financial access uses the existing "budgets" permission module.
-- ----------------------------------------------------------------------------

CREATE TABLE public.project_budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  company_id uuid NOT NULL,

  project_id uuid NOT NULL,

  budget_amount numeric(14,2) NOT NULL DEFAULT 0
    CHECK (
      budget_amount >= 0
      AND budget_amount <> 'NaN'::numeric
    ),

  currency_code text NOT NULL
    CHECK (currency_code ~ '^[A-Z]{3}$'),

  notes text,

  created_by uuid DEFAULT auth.uid()
    REFERENCES public.users(id) ON DELETE SET NULL,

  updated_by uuid
    REFERENCES public.users(id) ON DELETE SET NULL,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT project_budgets_project_company_fk
    FOREIGN KEY (project_id, company_id)
    REFERENCES public.projects(id, company_id)
    ON DELETE CASCADE,

  CONSTRAINT project_budgets_one_per_project
    UNIQUE (project_id, company_id),

  CONSTRAINT project_budgets_notes_length_check
    CHECK (notes IS NULL OR char_length(notes) <= 3000)
);


-- ----------------------------------------------------------------------------
-- 4. Project tasks
-- ----------------------------------------------------------------------------

CREATE TABLE public.project_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  company_id uuid NOT NULL,

  project_id uuid NOT NULL,

  title text NOT NULL,
  description text,

  status text NOT NULL DEFAULT 'todo'
    CHECK (status IN (
      'todo',
      'in_progress',
      'blocked',
      'done',
      'cancelled'
    )),

  priority text NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high', 'urgent')),

  start_date date,
  due_date date,

  progress_percent smallint NOT NULL DEFAULT 0
    CHECK (progress_percent BETWEEN 0 AND 100),

  assigned_to uuid
    REFERENCES public.users(id) ON DELETE SET NULL,

  sort_order integer NOT NULL DEFAULT 0,

  created_by uuid DEFAULT auth.uid()
    REFERENCES public.users(id) ON DELETE SET NULL,

  updated_by uuid
    REFERENCES public.users(id) ON DELETE SET NULL,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT project_tasks_project_company_fk
    FOREIGN KEY (project_id, company_id)
    REFERENCES public.projects(id, company_id)
    ON DELETE CASCADE,

  CONSTRAINT project_tasks_title_valid_check
    CHECK (char_length(btrim(title)) BETWEEN 2 AND 200),

  CONSTRAINT project_tasks_description_length_check
    CHECK (description IS NULL OR char_length(description) <= 5000),

  CONSTRAINT project_tasks_dates_valid_check
    CHECK (
      start_date IS NULL
      OR due_date IS NULL
      OR due_date >= start_date
    )
);


-- ----------------------------------------------------------------------------
-- 5. Validate project activity
-- A standard project requires "projects".
-- A construction project requires "btp".
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION app.assert_project_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NOT app.project_activity_enabled(
    NEW.company_id,
    NEW.project_type
  ) THEN
    RAISE EXCEPTION 'company activity does not permit this project type'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$function$;


CREATE TRIGGER projects_10_assert_activity
BEFORE INSERT OR UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION app.assert_project_activity();


-- ----------------------------------------------------------------------------
-- 6. Validate project managers
-- A manager must be an active member of the same company.
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION app.validate_project_manager()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NEW.manager_user_id IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.manager_user_id IS DISTINCT FROM OLD.manager_user_id)
     AND NOT EXISTS (
       SELECT 1
       FROM public.company_memberships m
       JOIN public.users u ON u.id = m.user_id AND u.status = 'active'
       WHERE m.company_id = NEW.company_id
         AND m.user_id = NEW.manager_user_id
         AND m.status = 'active'
     ) THEN
    RAISE EXCEPTION 'project manager must be an active company member'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$function$;


CREATE TRIGGER projects_20_validate_manager
BEFORE INSERT OR UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION app.validate_project_manager();


-- ----------------------------------------------------------------------------
-- 7. Validate task assignees
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION app.validate_project_task_assignee()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NEW.assigned_to IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.assigned_to IS DISTINCT FROM OLD.assigned_to)
     AND NOT EXISTS (
       SELECT 1
       FROM public.company_memberships m
       JOIN public.users u ON u.id = m.user_id AND u.status = 'active'
       WHERE m.company_id = NEW.company_id
         AND m.user_id = NEW.assigned_to
         AND m.status = 'active'
     ) THEN
    RAISE EXCEPTION 'task assignee must be an active company member'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$function$;


CREATE TRIGGER project_tasks_20_validate_assignee
BEFORE INSERT OR UPDATE ON public.project_tasks
FOR EACH ROW
EXECUTE FUNCTION app.validate_project_task_assignee();


-- ----------------------------------------------------------------------------
-- 8. Employee task update restrictions
-- Employees can update only their assigned tasks.
-- They can change status and progress, not task ownership or content.
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION app.guard_project_task_employee_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_is_employee boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM public.company_memberships m
    WHERE m.company_id = OLD.company_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'active'
      AND m.role_code = 'employee'
  )
  INTO v_is_employee;

  IF v_is_employee THEN
    IF OLD.assigned_to IS DISTINCT FROM (SELECT auth.uid()) THEN
      RAISE EXCEPTION 'employees can only update their assigned tasks'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.id IS DISTINCT FROM OLD.id
       OR NEW.company_id IS DISTINCT FROM OLD.company_id
       OR NEW.project_id IS DISTINCT FROM OLD.project_id
       OR NEW.title IS DISTINCT FROM OLD.title
       OR NEW.description IS DISTINCT FROM OLD.description
       OR NEW.priority IS DISTINCT FROM OLD.priority
       OR NEW.start_date IS DISTINCT FROM OLD.start_date
       OR NEW.due_date IS DISTINCT FROM OLD.due_date
       OR NEW.assigned_to IS DISTINCT FROM OLD.assigned_to
       OR NEW.sort_order IS DISTINCT FROM OLD.sort_order
       OR NEW.created_by IS DISTINCT FROM OLD.created_by
       OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'employees can only update task progress and status'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.status = 'cancelled' THEN
      RAISE EXCEPTION 'employees cannot cancel tasks'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;


CREATE TRIGGER project_tasks_10_guard_employee_update
BEFORE UPDATE ON public.project_tasks
FOR EACH ROW
EXECUTE FUNCTION app.guard_project_task_employee_update();


-- ----------------------------------------------------------------------------
-- 9. Updated timestamps and audit users
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION app.touch_project_record()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := now();
  NEW.updated_by := (SELECT auth.uid());
  RETURN NEW;
END;
$function$;


CREATE TRIGGER projects_90_touch_updated_at
BEFORE UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION app.touch_project_record();


CREATE TRIGGER project_tasks_90_touch_updated_at
BEFORE UPDATE ON public.project_tasks
FOR EACH ROW
EXECUTE FUNCTION app.touch_project_record();


CREATE TRIGGER project_budgets_90_touch_updated_at
BEFORE UPDATE ON public.project_budgets
FOR EACH ROW
EXECUTE FUNCTION app.touch_project_record();


-- ----------------------------------------------------------------------------
-- 10. Indexes
-- ----------------------------------------------------------------------------

CREATE INDEX projects_company_status_idx
  ON public.projects(company_id, status);

CREATE INDEX projects_company_due_date_idx
  ON public.projects(company_id, due_date);

CREATE INDEX projects_manager_idx
  ON public.projects(company_id, manager_user_id);

CREATE INDEX project_tasks_project_status_idx
  ON public.project_tasks(company_id, project_id, status);

CREATE INDEX project_tasks_assignee_status_idx
  ON public.project_tasks(company_id, assigned_to, status);

CREATE INDEX project_tasks_due_date_idx
  ON public.project_tasks(company_id, due_date);

CREATE INDEX project_budgets_company_idx
  ON public.project_budgets(company_id);


-- ----------------------------------------------------------------------------
-- 11. Permissions catalogue
-- ----------------------------------------------------------------------------

INSERT INTO public.permissions (module, action)
SELECT modules.module, actions.action
FROM (VALUES ('projects'), ('project_tasks')) AS modules(module)
CROSS JOIN unnest(
  ARRAY['read', 'create', 'update', 'validate', 'cancel', 'export']
) AS actions(action)
ON CONFLICT (module, action) DO NOTHING;


-- Owners and company administrators: all project permissions.
INSERT INTO public.role_permissions (role_code, module, action)
SELECT roles.role_code, p.module, p.action
FROM (VALUES ('owner'), ('company_admin')) AS roles(role_code)
JOIN public.permissions p
  ON p.module IN ('projects', 'project_tasks')
ON CONFLICT (role_code, module, action) DO NOTHING;


-- Operations: create, read and update projects and tasks.
INSERT INTO public.role_permissions (role_code, module, action)
VALUES
  ('operations', 'projects', 'read'),
  ('operations', 'projects', 'create'),
  ('operations', 'projects', 'update'),
  ('operations', 'project_tasks', 'read'),
  ('operations', 'project_tasks', 'create'),
  ('operations', 'project_tasks', 'update')
ON CONFLICT (role_code, module, action) DO NOTHING;


-- Finance and auditors: read and export project information.
INSERT INTO public.role_permissions (role_code, module, action)
SELECT roles.role_code, permissions.module, permissions.action
FROM (VALUES ('finance'), ('auditor')) AS roles(role_code)
CROSS JOIN (
  VALUES
    ('projects', 'read'),
    ('projects', 'export'),
    ('project_tasks', 'read'),
    ('project_tasks', 'export')
) AS permissions(module, action)
ON CONFLICT (role_code, module, action) DO NOTHING;


-- Employees: read projects and read/update their assigned tasks.
INSERT INTO public.role_permissions (role_code, module, action)
VALUES
  ('employee', 'projects', 'read'),
  ('employee', 'project_tasks', 'read'),
  ('employee', 'project_tasks', 'update')
ON CONFLICT (role_code, module, action) DO NOTHING;


-- ----------------------------------------------------------------------------
-- 12. Row Level Security
-- ----------------------------------------------------------------------------

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_budgets ENABLE ROW LEVEL SECURITY;


-- Projects: SELECT
CREATE POLICY projects_select
ON public.projects
FOR SELECT
TO authenticated
USING (
  app.has_permission(company_id, 'projects', 'read')
  AND app.project_activity_enabled(company_id, project_type)
);


-- Projects: INSERT
CREATE POLICY projects_insert
ON public.projects
FOR INSERT
TO authenticated
WITH CHECK (
  app.has_permission(company_id, 'projects', 'create')
  AND app.project_activity_enabled(company_id, project_type)
);


-- Projects: UPDATE
CREATE POLICY projects_update
ON public.projects
FOR UPDATE
TO authenticated
USING (
  app.project_activity_enabled(company_id, project_type)
  AND (
    app.has_permission(company_id, 'projects', 'update')
    OR app.has_permission(company_id, 'projects', 'validate')
    OR app.has_permission(company_id, 'projects', 'cancel')
  )
)
WITH CHECK (
  app.project_activity_enabled(company_id, project_type)
  AND (
    app.has_permission(company_id, 'projects', 'update')
    OR app.has_permission(company_id, 'projects', 'validate')
    OR app.has_permission(company_id, 'projects', 'cancel')
  )
);


-- Tasks: SELECT
-- Employees can only see tasks assigned to themselves.
-- Managers can see all tasks.
-- Finance and auditors can read/export all tasks.
CREATE POLICY project_tasks_select
ON public.project_tasks
FOR SELECT
TO authenticated
USING (
  app.has_permission(company_id, 'project_tasks', 'read')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_tasks.project_id
      AND p.company_id = project_tasks.company_id
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
  AND (
    app.has_permission(company_id, 'project_tasks', 'export')
    OR app.has_permission(company_id, 'project_tasks', 'export')
    OR assigned_to = (SELECT auth.uid())
  )
);


-- Tasks: INSERT
CREATE POLICY project_tasks_insert
ON public.project_tasks
FOR INSERT
TO authenticated
WITH CHECK (
  app.has_permission(company_id, 'project_tasks', 'create')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_tasks.project_id
      AND p.company_id = project_tasks.company_id
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
);


-- Tasks: UPDATE
-- Employees are constrained to their own assigned tasks by RLS and trigger.
CREATE POLICY project_tasks_update
ON public.project_tasks
FOR UPDATE
TO authenticated
USING (
  app.has_permission(company_id, 'project_tasks', 'update')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_tasks.project_id
      AND p.company_id = project_tasks.company_id
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
  AND (
    app.has_permission(company_id, 'project_tasks', 'create')
    OR assigned_to = (SELECT auth.uid())
  )
)
WITH CHECK (
  app.has_permission(company_id, 'project_tasks', 'update')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_tasks.project_id
      AND p.company_id = project_tasks.company_id
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
  AND (
    app.has_permission(company_id, 'project_tasks', 'create')
    OR assigned_to = (SELECT auth.uid())
  )
);


-- Project budgets: SELECT
-- Uses the existing budgets permissions.
CREATE POLICY project_budgets_select
ON public.project_budgets
FOR SELECT
TO authenticated
USING (
  app.has_permission(company_id, 'budgets', 'read')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_budgets.project_id
      AND p.company_id = project_budgets.company_id
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
);


-- Project budgets: INSERT
CREATE POLICY project_budgets_insert
ON public.project_budgets
FOR INSERT
TO authenticated
WITH CHECK (
  app.has_permission(company_id, 'budgets', 'create')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_budgets.project_id
      AND p.company_id = project_budgets.company_id
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
);


-- Project budgets: UPDATE
CREATE POLICY project_budgets_update
ON public.project_budgets
FOR UPDATE
TO authenticated
USING (
  app.has_permission(company_id, 'budgets', 'update')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_budgets.project_id
      AND p.company_id = project_budgets.company_id
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
)
WITH CHECK (
  app.has_permission(company_id, 'budgets', 'update')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_budgets.project_id
      AND p.company_id = project_budgets.company_id
      AND app.project_activity_enabled(p.company_id, p.project_type)
  )
);


-- ----------------------------------------------------------------------------
-- 13. Table privileges
-- No direct access for anon, PUBLIC or service_role.
-- No DELETE privilege is granted.
-- ----------------------------------------------------------------------------

REVOKE ALL ON TABLE
  public.projects,
  public.project_tasks,
  public.project_budgets
FROM PUBLIC, anon, service_role;

GRANT SELECT, INSERT, UPDATE ON TABLE
  public.projects,
  public.project_tasks,
  public.project_budgets
TO authenticated;


-- ----------------------------------------------------------------------------
-- 14. Function privileges
-- Trigger functions are not directly callable by API roles.
-- ----------------------------------------------------------------------------

REVOKE ALL ON FUNCTION app.assert_project_activity()
  FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION app.validate_project_manager()
  FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION app.validate_project_task_assignee()
  FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION app.guard_project_task_employee_update()
  FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION app.touch_project_record()
  FROM PUBLIC, anon, authenticated;


-- ----------------------------------------------------------------------------
-- 15. Documentation
-- ----------------------------------------------------------------------------

COMMENT ON TABLE public.projects IS
  'Shared project engine. Standard projects require projects activity; construction projects require btp activity.';

COMMENT ON COLUMN public.projects.project_type IS
  'project = general project; construction = BTP chantier.';

COMMENT ON TABLE public.project_tasks IS
  'Tasks belonging to a project and an active company. Employees can only update their assigned tasks.';

COMMENT ON TABLE public.project_budgets IS
  'One summary budget per project. Access is controlled by the existing budgets permission module.';
