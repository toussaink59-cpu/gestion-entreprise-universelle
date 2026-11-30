-- Weighted project progress based on planned task effort.
-- One working day is normalized to eight working hours.
-- Active tasks without an estimate make the project percentage incomplete;
-- no arbitrary estimates are invented for existing tasks.

alter table public.project_tasks
  add column planned_effort numeric(12,2),
  add column planned_effort_unit text not null default 'day',
  add constraint project_tasks_planned_effort_positive_check
    check (
      planned_effort is null
      or (planned_effort > 0 and planned_effort < 'Infinity'::numeric)
    ),
  add constraint project_tasks_planned_effort_unit_check
    check (planned_effort_unit in ('hour', 'day'));

comment on column public.project_tasks.planned_effort is
  'Planned task workload. NULL means that the task still needs an estimate.';
comment on column public.project_tasks.planned_effort_unit is
  'Workload unit: hour or day. One working day is normalized to eight hours.';

alter table public.projects
  add column progress_estimation_complete boolean not null default true;

comment on column public.projects.progress_estimation_complete is
  'False while at least one non-cancelled task has no planned effort estimate.';

create or replace function app.recalculate_project_progress(
  p_company_id uuid,
  p_project_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_active_count bigint;
  v_unestimated_count bigint;
  v_total_effort_hours numeric;
  v_weighted_progress numeric;
  v_is_complete boolean;
  v_progress numeric;
begin
  -- Serialize recalculations per project. The next SELECT then sees task
  -- changes committed by a transaction that held this project row first.
  perform 1
  from public.projects p
  where p.id = p_project_id
    and p.company_id = p_company_id
  for update;
  if not found then
    return;
  end if;

  select
    count(*) filter (where t.status <> 'cancelled'),
    count(*) filter (where t.status <> 'cancelled' and t.planned_effort is null),
    coalesce(
      sum(t.planned_effort * case t.planned_effort_unit when 'day' then 8 else 1 end)
        filter (where t.status <> 'cancelled' and t.planned_effort is not null),
      0
    ),
    coalesce(
      sum(t.progress_percent * t.planned_effort * case t.planned_effort_unit when 'day' then 8 else 1 end)
        filter (where t.status <> 'cancelled' and t.planned_effort is not null),
      0
    )
  into v_active_count, v_unestimated_count, v_total_effort_hours, v_weighted_progress
  from public.project_tasks t
  where t.company_id = p_company_id
    and t.project_id = p_project_id;

  if v_active_count = 0 then
    v_is_complete := true;
    v_progress := 0;
  elsif v_unestimated_count > 0 or v_total_effort_hours <= 0 then
    v_is_complete := false;
    v_progress := 0;
  else
    v_is_complete := true;
    v_progress := round(v_weighted_progress / v_total_effort_hours, 0);
  end if;

  update public.projects p
  set progress_percent = v_progress,
      progress_estimation_complete = v_is_complete,
      updated_at = now()
  where p.id = p_project_id
    and p.company_id = p_company_id;
end;
$$;

revoke all on function app.recalculate_project_progress(uuid, uuid)
  from public, anon, authenticated;

-- The global percentage is calculated by task triggers; authenticated API
-- clients must not overwrite it directly on project rows.
create or replace function app.guard_automatic_project_progress()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      if new.progress_percent <> 0 or new.progress_estimation_complete is distinct from true then
        raise exception 'project progress is calculated automatically from task effort'
          using errcode = '42501';
      end if;
    elsif old.progress_percent is distinct from new.progress_percent
       or old.progress_estimation_complete is distinct from new.progress_estimation_complete then
      raise exception 'project progress is calculated automatically from task effort'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function app.guard_automatic_project_progress()
  from public, anon, authenticated;

drop trigger if exists projects_guard_automatic_progress on public.projects;
create trigger projects_guard_automatic_progress
before insert or update on public.projects
for each row
execute function app.guard_automatic_project_progress();

-- Employees may update progress on their assigned tasks, but must not change
-- the planned workload that weights the project calculation.
create or replace function app.guard_project_task_effort_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.planned_effort is distinct from new.planned_effort
     or old.planned_effort_unit is distinct from new.planned_effort_unit then
    if not app.has_permission(new.company_id, 'project_tasks', 'create') then
      raise exception 'permission to change planned task effort is required'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function app.guard_project_task_effort_change()
  from public, anon, authenticated;

drop trigger if exists project_tasks_guard_effort_change on public.project_tasks;
create trigger project_tasks_guard_effort_change
before update of planned_effort, planned_effort_unit on public.project_tasks
for each row
execute function app.guard_project_task_effort_change();

create or replace function app.sync_project_progress_after_task_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform app.recalculate_project_progress(old.company_id, old.project_id);
    return old;
  elsif tg_op = 'UPDATE' then
    if old.company_id is distinct from new.company_id
       or old.project_id is distinct from new.project_id then
      perform app.recalculate_project_progress(old.company_id, old.project_id);
    end if;
    perform app.recalculate_project_progress(new.company_id, new.project_id);
    return new;
  else
    perform app.recalculate_project_progress(new.company_id, new.project_id);
    return new;
  end if;
end;
$$;

revoke all on function app.sync_project_progress_after_task_change()
  from public, anon, authenticated;

drop trigger if exists project_tasks_sync_weighted_progress on public.project_tasks;
create trigger project_tasks_sync_weighted_progress
after insert or delete or update of
  company_id, project_id, status, progress_percent, planned_effort, planned_effort_unit
on public.project_tasks
for each row
execute function app.sync_project_progress_after_task_change();

-- Revalidate project activity only when a project is inserted or its
-- company/type changes. Progress-only updates from task recalculation
-- must not be blocked by an activity check unrelated to those fields.
drop trigger if exists projects_10_assert_activity on public.projects;
create trigger projects_10_assert_activity
before insert or update of company_id, project_type
on public.projects
for each row execute function app.assert_project_activity();
-- Recompute all existing projects once. Legacy active tasks without an effort
-- remain explicitly incomplete until their estimate is entered by a manager.
do $$
declare
  v_project record;
begin
  for v_project in select p.company_id, p.id from public.projects p loop
    perform app.recalculate_project_progress(v_project.company_id, v_project.id);
  end loop;
end;
$$;
