-- Trial access control: one 14-day trial per user account, started on the
-- first company creation. Existing active owners are grandfathered as legacy.
-- Reads and exports remain available after trial expiry.

begin;

-- ---------------------------------------------------------------------------
-- Private account-level access and immutable company billing ownership
-- ---------------------------------------------------------------------------

create table app.account_access (
  user_id uuid primary key
    references public.users(id) on delete cascade,
  status text not null
    check (status in ('legacy', 'trial', 'active')),
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  created_at timestamptz not null default statement_timestamp(),
  constraint account_access_trial_dates_check check (
    status <> 'trial'
    or (
      trial_started_at is not null
      and trial_ends_at is not null
      and trial_ends_at > trial_started_at
    )
  )
);

comment on table app.account_access is
  'Private account-level access state. Trial dates are set once at first company creation.';

create table app.company_billing_accounts (
  company_id uuid primary key
    references public.companies(id) on delete cascade,
  billing_owner_user_id uuid not null
    references app.account_access(user_id) on delete restrict,
  created_at timestamptz not null default statement_timestamp()
);

comment on table app.company_billing_accounts is
  'Private, stable mapping from each company to the account that owns its access period.';

create index company_billing_accounts_owner_idx
  on app.company_billing_accounts (billing_owner_user_id);

-- These tables are private even though authenticated already has USAGE on app.
-- RLS without policies is an additional deny-by-default layer.
revoke all on table app.account_access from public, anon, authenticated, service_role;
revoke all on table app.company_billing_accounts from public, anon, authenticated, service_role;
alter table app.account_access enable row level security;
alter table app.company_billing_accounts enable row level security;

-- ---------------------------------------------------------------------------
-- Backfill: preserve existing active owners and bind every existing company
-- ---------------------------------------------------------------------------

do $migration$
begin
  if exists (
    select 1
    from public.companies c
    where not exists (
      select 1
      from public.company_memberships m
      where m.company_id = c.id
        and m.role_code = 'owner'
        and m.status = 'active'
    )
  ) then
    raise exception
      'Trial migration stopped: at least one existing company has no active owner.'
      using errcode = '23514';
  end if;
end;
$migration$;

-- All users who currently hold an active owner membership keep legacy access.
insert into app.account_access (user_id, status)
select distinct m.user_id, 'legacy'
from public.company_memberships m
where m.role_code = 'owner'
  and m.status = 'active';

-- Prefer the original creator recorded by company.created when that account
-- is still an active owner. Otherwise use the earliest active owner membership.
insert into app.company_billing_accounts (company_id, billing_owner_user_id)
select
  c.id,
  coalesce(creator.user_id, fallback_owner.user_id)
from public.companies c
left join lateral (
  select m.user_id
  from public.audit_events e
  join public.company_memberships m
    on m.company_id = c.id
   and m.user_id = e.actor_user_id
   and m.role_code = 'owner'
   and m.status = 'active'
  where e.company_id = c.id
    and e.entity_type = 'company'
    and e.entity_id = c.id
    and e.action = 'company.created'
    and e.actor_user_id is not null
  order by e.created_at asc, e.id asc
  limit 1
) creator on true
left join lateral (
  select m.user_id
  from public.company_memberships m
  where m.company_id = c.id
    and m.role_code = 'owner'
    and m.status = 'active'
  order by m.created_at asc, m.id asc
  limit 1
) fallback_owner on true;

-- ---------------------------------------------------------------------------
-- Internal permission helper: missing access rows fail closed
-- ---------------------------------------------------------------------------

create or replace function app.account_can_write(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from app.account_access aa
    where aa.user_id = p_user_id
      and (
        aa.status in ('legacy', 'active')
        or (
          aa.status = 'trial'
          and aa.trial_ends_at > statement_timestamp()
        )
      )
  );
$$;

revoke all on function app.account_can_write(uuid)
  from public, anon, authenticated, service_role;

-- The billing owner's access state gates every company write centrally.
-- Read and export permissions intentionally remain available after expiry.
create or replace function app.has_permission(
  p_company_id uuid,
  p_module text,
  p_action text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.company_memberships m
    join public.users u
      on u.id = m.user_id
     and u.status = 'active'
    join public.companies c
      on c.id = m.company_id
     and c.status = 'active'
    join public.role_permissions rp
      on rp.role_code = m.role_code
     and rp.module = p_module
     and rp.action = p_action
    where m.company_id = p_company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and (
        p_action in ('read', 'export')
        or exists (
          select 1
          from app.company_billing_accounts cba
          where cba.company_id = p_company_id
            and app.account_can_write(cba.billing_owner_user_id)
        )
      )
  );
$$;

-- ---------------------------------------------------------------------------
-- Start one trial at the first company insert; never reset or extend it
-- ---------------------------------------------------------------------------

create or replace function app.start_company_trial()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_status text;
  v_trial_ends_at timestamptz;
begin
  if v_actor is null then
    raise exception 'authenticated company creator required'
      using errcode = '28000';
  end if;

  if not exists (
    select 1
    from public.users u
    where u.id = v_actor
      and u.status = 'active'
  ) then
    raise exception 'active company creator required'
      using errcode = '42501';
  end if;

  insert into app.account_access (
    user_id,
    status,
    trial_started_at,
    trial_ends_at
  )
  values (
    v_actor,
    'trial',
    statement_timestamp(),
    statement_timestamp() + interval '14 days'
  )
  on conflict (user_id) do nothing;

  -- Serialize concurrent company creations for the same account. A unique
  -- user_id plus this row lock ensures the trial can only be started once.
  select aa.status, aa.trial_ends_at
    into v_status, v_trial_ends_at
  from app.account_access aa
  where aa.user_id = v_actor
  for update;

  if not found then
    raise exception 'account access record is missing'
      using errcode = '55000';
  end if;

  if v_status = 'trial'
     and (v_trial_ends_at is null or v_trial_ends_at <= statement_timestamp()) then
    raise exception 'free trial has expired; company creation is disabled'
      using errcode = '55000';
  end if;

  if v_status not in ('legacy', 'trial', 'active') then
    raise exception 'company creation is not allowed for this account'
      using errcode = '42501';
  end if;

  insert into app.company_billing_accounts (company_id, billing_owner_user_id)
  values (new.id, v_actor);

  return new;
end;
$$;

revoke all on function app.start_company_trial()
  from public, anon, authenticated, service_role;

create trigger companies_start_trial
  after insert on public.companies
  for each row execute function app.start_company_trial();

-- ---------------------------------------------------------------------------
-- Read-only status RPC for the dashboard. Membership is checked here because
-- the private account tables are intentionally not directly accessible.
-- ---------------------------------------------------------------------------

create or replace function public.get_company_access_status(p_company_id uuid)
returns table (
  access_status text,
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  days_remaining integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
begin
  if v_actor is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;

  if not exists (
    select 1
    from public.company_memberships m
    join public.users u
      on u.id = m.user_id
     and u.status = 'active'
    where m.company_id = p_company_id
      and m.user_id = v_actor
      and m.status = 'active'
  ) then
    raise exception 'active company membership required'
      using errcode = '42501';
  end if;

  return query
  select
    case
      when aa.status = 'trial'
       and aa.trial_ends_at <= statement_timestamp()
        then 'read_only'
      else aa.status
    end,
    aa.trial_started_at,
    aa.trial_ends_at,
    case
      when aa.status = 'trial' then
        greatest(
          0,
          ceil(extract(epoch from (aa.trial_ends_at - statement_timestamp())) / 86400.0)::integer
        )
      else null
    end
  from app.company_billing_accounts cba
  join app.account_access aa
    on aa.user_id = cba.billing_owner_user_id
  where cba.company_id = p_company_id;

  if not found then
    raise exception 'company access configuration is missing'
      using errcode = '55000';
  end if;
end;
$$;

revoke all on function public.get_company_access_status(uuid)
  from public, anon, authenticated;
grant execute on function public.get_company_access_status(uuid)
  to authenticated;


-- Harden legacy trigger functions against mutable search_path.
alter function app.audit_no_change()
  set search_path = '';

alter function app.touch_updated_at()
  set search_path = '';

commit;