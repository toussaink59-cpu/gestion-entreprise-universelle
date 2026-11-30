-- Run only against the local PolyGest test database after the migration.
-- All rows are wrapped in a transaction and rolled back at the end.
begin;

do $$
declare
  v_company_id uuid;
  v_actor_id uuid;
  v_project_id uuid;
  v_task_one uuid;
  v_task_two uuid;
  v_task_three uuid;
  v_task_four uuid;
  v_progress numeric;
  v_complete boolean;
  v_project_type text;
  v_project_columns text;
  v_project_values text;
  v_task_columns text;
  v_task_values text;
  v_has_created_by boolean;
  v_has_updated_by boolean;
begin
  select c.id, m.user_id,
         case when c.activity_codes @> array['projects']::text[] then 'project' else 'construction' end
    into v_company_id, v_actor_id, v_project_type
  from public.companies c
  join public.company_memberships m
    on m.company_id = c.id and m.status = 'active'
  join public.users u on u.id = m.user_id and u.status = 'active'
  where c.status = 'active'
    and m.role_code in ('owner', 'company_admin', 'operations')
    and (c.activity_codes @> array['projects']::text[] or c.activity_codes @> array['btp']::text[])
  order by c.created_at
  limit 1;

  if v_company_id is null or v_actor_id is null then
    raise exception 'Weighted progress test needs one active local company and an owner/admin/operations member.';
  end if;

  perform set_config('request.jwt.claim.sub', v_actor_id::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_actor_id::text, 'role', 'authenticated')::text, true);

  -- Build a project insert that also supplies audit columns when the schema has them.
  v_project_columns := 'company_id, name, project_type, status, priority, manager_user_id';
  v_project_values := '$1, $2, $3, $4, $5, $6';
  select exists(select 1 from information_schema.columns where table_schema='public' and table_name='projects' and column_name='created_by') into v_has_created_by;
  select exists(select 1 from information_schema.columns where table_schema='public' and table_name='projects' and column_name='updated_by') into v_has_updated_by;
  if v_has_created_by then
    v_project_columns := v_project_columns || ', created_by';
    v_project_values := v_project_values || ', $7';
  end if;
  if v_has_updated_by then
    v_project_columns := v_project_columns || ', updated_by';
    v_project_values := v_project_values || case when v_has_created_by then ', $8' else ', $7' end;
  end if;
  if v_has_created_by and v_has_updated_by then
    execute format('insert into public.projects (%s) values (%s) returning id', v_project_columns, v_project_values)
      into v_project_id using v_company_id, '__weighted_progress_test__', v_project_type, 'planned', 'normal', v_actor_id, v_actor_id, v_actor_id;
  elsif v_has_created_by or v_has_updated_by then
    execute format('insert into public.projects (%s) values (%s) returning id', v_project_columns, v_project_values)
      into v_project_id using v_company_id, '__weighted_progress_test__', v_project_type, 'planned', 'normal', v_actor_id, v_actor_id;
  else
    execute format('insert into public.projects (%s) values (%s) returning id', v_project_columns, v_project_values)
      into v_project_id using v_company_id, '__weighted_progress_test__', v_project_type, 'planned', 'normal', v_actor_id;
  end if;

  v_task_columns := 'company_id, project_id, title, description, priority, due_date, assigned_to, status, progress_percent, planned_effort, planned_effort_unit';
  v_task_values := '$1, $2, $3, $4, $5, $6::date, $7, $8, $9, $10::numeric, $11';
  select exists(select 1 from information_schema.columns where table_schema='public' and table_name='project_tasks' and column_name='created_by') into v_has_created_by;
  select exists(select 1 from information_schema.columns where table_schema='public' and table_name='project_tasks' and column_name='updated_by') into v_has_updated_by;
  if v_has_created_by then
    v_task_columns := v_task_columns || ', created_by';
    v_task_values := v_task_values || ', $12';
  end if;
  if v_has_updated_by then
    v_task_columns := v_task_columns || ', updated_by';
    v_task_values := v_task_values || case when v_has_created_by then ', $13' else ', $12' end;
  end if;

  if v_has_created_by and v_has_updated_by then
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_one using v_company_id, v_project_id, 'Test charge 8h', null, 'normal', null, v_actor_id, 'in_progress', 30, 8, 'hour', v_actor_id, v_actor_id;
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_two using v_company_id, v_project_id, 'Test charge 1j', null, 'normal', null, v_actor_id, 'in_progress', 50, 1, 'day', v_actor_id, v_actor_id;
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_three using v_company_id, v_project_id, 'Test charge 4h', null, 'normal', null, v_actor_id, 'todo', 0, 4, 'hour', v_actor_id, v_actor_id;
  elsif v_has_created_by or v_has_updated_by then
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_one using v_company_id, v_project_id, 'Test charge 8h', null, 'normal', null, v_actor_id, 'in_progress', 30, 8, 'hour', v_actor_id;
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_two using v_company_id, v_project_id, 'Test charge 1j', null, 'normal', null, v_actor_id, 'in_progress', 50, 1, 'day', v_actor_id;
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_three using v_company_id, v_project_id, 'Test charge 4h', null, 'normal', null, v_actor_id, 'todo', 0, 4, 'hour', v_actor_id;
  else
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_one using v_company_id, v_project_id, 'Test charge 8h', null, 'normal', null, v_actor_id, 'in_progress', 30, 8, 'hour';
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_two using v_company_id, v_project_id, 'Test charge 1j', null, 'normal', null, v_actor_id, 'in_progress', 50, 1, 'day';
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_three using v_company_id, v_project_id, 'Test charge 4h', null, 'normal', null, v_actor_id, 'todo', 0, 4, 'hour';
  end if;

  select progress_percent, progress_estimation_complete into v_progress, v_complete
  from public.projects where id = v_project_id and company_id = v_company_id;
  if v_progress <> 32 or not v_complete then
    raise exception 'Expected 32%% complete after 3 estimated tasks; got % (complete=%).', v_progress, v_complete;
  end if;

  update public.project_tasks set status = 'cancelled' where id = v_task_three;
  select progress_percent, progress_estimation_complete into v_progress, v_complete
  from public.projects where id = v_project_id and company_id = v_company_id;
  if v_progress <> 40 or not v_complete then
    raise exception 'Expected 40%% after excluding the cancelled task; got % (complete=%).', v_progress, v_complete;
  end if;

  if v_has_created_by and v_has_updated_by then
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_four using v_company_id, v_project_id, 'Test task without effort', null, 'normal', null, v_actor_id, 'todo', 0, null, 'hour', v_actor_id, v_actor_id;
  elsif v_has_created_by or v_has_updated_by then
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_four using v_company_id, v_project_id, 'Test task without effort', null, 'normal', null, v_actor_id, 'todo', 0, null, 'hour', v_actor_id;
  else
    execute format('insert into public.project_tasks (%s) values (%s) returning id', v_task_columns, v_task_values)
      into v_task_four using v_company_id, v_project_id, 'Test task without effort', null, 'normal', null, v_actor_id, 'todo', 0, null, 'hour';
  end if;

  select progress_percent, progress_estimation_complete into v_progress, v_complete
  from public.projects where id = v_project_id and company_id = v_company_id;
  if v_progress <> 0 or v_complete then
    raise exception 'Expected incomplete progress while one active task has no estimate; got % (complete=%).', v_progress, v_complete;
  end if;

  update public.project_tasks set planned_effort = 2, planned_effort_unit = 'hour' where id = v_task_four;
  select progress_percent, progress_estimation_complete into v_progress, v_complete
  from public.projects where id = v_project_id and company_id = v_company_id;
  if v_progress <> 36 or not v_complete then
    raise exception 'Expected 36%% after estimating the remaining task; got % (complete=%).', v_progress, v_complete;
  end if;

  delete from public.project_tasks where id = v_task_one;
  select progress_percent, progress_estimation_complete into v_progress, v_complete
  from public.projects where id = v_project_id and company_id = v_company_id;
  if v_progress <> 40 or not v_complete then
    raise exception 'Expected 40%% after deleting the 30%% task and retaining the 50%% one plus the new zero-progress task; got % (complete=%).', v_progress, v_complete;
  end if;

  raise notice 'PASS: weighted 8h/day calculation, cancelled-task exclusion, incomplete-estimate flag, estimate update, and delete trigger.';
end;
$$;
DO $weighted_progress_activity_trigger_test$
DECLARE
  v_definition text;
BEGIN
  SELECT pg_get_triggerdef(t.oid)
    INTO v_definition
  FROM pg_trigger t
  JOIN pg_class c ON c.oid = t.tgrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname = 'projects'
    AND t.tgname = 'projects_10_assert_activity'
    AND NOT t.tgisinternal;

  IF v_definition IS NULL
     OR v_definition NOT ILIKE '%BEFORE INSERT OR UPDATE OF company_id, project_type%' THEN
    RAISE EXCEPTION 'Project activity trigger must only run on INSERT or UPDATE OF company_id, project_type. Current definition: %', v_definition;
  END IF;
END;
$weighted_progress_activity_trigger_test$;

rollback;
