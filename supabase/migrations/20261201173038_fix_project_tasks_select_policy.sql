BEGIN;

DROP POLICY IF EXISTS project_tasks_select ON public.project_tasks;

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
    OR app.has_permission(company_id, 'project_tasks', 'create')
    OR assigned_to = (SELECT auth.uid())
  )
);

COMMIT;