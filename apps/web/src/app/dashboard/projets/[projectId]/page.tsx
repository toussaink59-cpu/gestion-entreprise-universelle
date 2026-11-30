import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { getProjectWorkspace } from "../workspace";
import { ProjectTaskForm } from "../task-form";
import { ProjectTaskProgressForm } from "../task-progress-form";
import { ProjectTaskEffortForm } from "../task-effort-form";
import { calculateWeightedProjectProgress } from "../progress";
import { ProjectBudgetForm } from "../budget-form";
import { ProjectMarketLifecyclePanel, type ProjectStartDelayEvent, type ProjectForceMajeureEvent } from "../market-lifecycle-panel";

type Props = {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ company?: string }>;
};

type ProjectRow = {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  project_type: "project" | "construction";
  status: string;
  priority: string;
  start_date: string | null;
  due_date: string | null;
  progress_percent: number;
  progress_estimation_complete: boolean;
  manager_user_id: string | null;
  contract_issued_at: string | null;
  notification_received_at: string | null;
  expected_start_date: string | null;
  actual_start_date: string | null;
};

type LifecycleQuery = {
  eq(column: string, value: string): LifecycleQuery;
  order(column: string, options: { ascending: boolean }): LifecycleQuery;
  maybeSingle(): Promise<{ data: unknown | null; error: { code?: string } | null }>;
  limit(count: number): Promise<{ data: unknown[] | null; error: { code?: string } | null }>;
};

type LifecycleReader = {
  from(table: string): { select(columns: string): LifecycleQuery };
};

type TaskRow = {
  id: string;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "blocked" | "done" | "cancelled";
  priority: string;
  due_date: string | null;
  progress_percent: number;
  assigned_to: string | null;
  planned_effort: string | number | null;
  planned_effort_unit: "hour" | "day";
};

type ProjectAssignee = { id: string; fullName: string };

type BudgetRow = {
  budget_amount: string | number;
  currency_code: string;
  notes: string | null;
};

const SECONDARY_LINK = "inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-sm font-medium text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const BUDGET_READ_ROLES = new Set(["owner", "company_admin", "finance", "auditor"]);

function formatDate(value: string | null, locale: string, fallback: string) {
  if (!value) return fallback;
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return fallback;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(parts[0], parts[1] - 1, parts[2]));
}

function formatAmount(value: string | number, currency: string, locale: string) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}

export default async function ProjectDetailPage({ params, searchParams }: Props) {
  await connection();
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const locale = await getLocale();
  const t = await getTranslations("Projects.Detail");
  const tt = await getTranslations("Projects.Tasks");
  const te = await getTranslations("Projects.TaskErrors");
  const workspace = await getProjectWorkspace(query.company);

  if (workspace.status === "choose") redirect("/dashboard/projets");
  if (workspace.status !== "ready") {
    const message = workspace.status === "error" || workspace.status === "denied" || workspace.status === "unavailable" ? workspace.message : te("loadFailed");
    return <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8"><PageHeader eyebrow={t("eyebrow")} title={t("title")} /><p role="alert" className="rounded-md border border-[var(--pg-border)] bg-[var(--pg-surface)] p-4 text-sm text-[var(--pg-text)]">{message}</p><Link href="/dashboard/projets" className={SECONDARY_LINK + " mt-4"}>{t("backToList")}</Link></main>;
  }
  if (!workspace.canRead || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(projectId)) notFound();

  const lifecycleReader = workspace.supabase as unknown as LifecycleReader;
  const { data: projectData, error: projectError } = await lifecycleReader
    .from("projects")
    .select("id, company_id, name, description, project_type, status, priority, start_date, due_date, progress_percent, progress_estimation_complete, manager_user_id, contract_issued_at, notification_received_at, expected_start_date, actual_start_date")
    .eq("id", projectId)
    .eq("company_id", workspace.company.id)
    .maybeSingle();
  if (projectError) {
    console.error("Project detail load failed:", { code: projectError.code });
    return <main className="mx-auto w-full max-w-5xl px-4 py-10"><PageHeader eyebrow={t("eyebrow")} title={t("title")} /><p role="alert" className="rounded-md border border-[#E7CACA] bg-[#FAF0F0] p-4 text-sm text-[#963F3F]">{t("loadFailed")}</p></main>;
  }
  if (!projectData) notFound();
  const project = projectData as unknown as ProjectRow;

  let lifecycleDelays: ProjectStartDelayEvent[] = [];
  let lifecycleForceEvents: ProjectForceMajeureEvent[] = [];
  let lifecycleLoadFailed = false;
  if (project.project_type === "construction") {
    const [delayResult, forceResult] = await Promise.all([
      lifecycleReader.from("project_start_delay_events")
        .select("id, previous_expected_start_date, new_expected_start_date, reason, created_at")
        .eq("company_id", workspace.company.id)
        .eq("project_id", project.id)
        .order("created_at", { ascending: false })
        .limit(50),
      lifecycleReader.from("project_force_majeure_events")
        .select("id, event_date, description, work_impact, letter_sent_at, letter_recipient, letter_reference, letter_summary, created_at")
        .eq("company_id", workspace.company.id)
        .eq("project_id", project.id)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);
    lifecycleLoadFailed = Boolean(delayResult.error || forceResult.error);
    lifecycleDelays = (delayResult.data ?? []) as ProjectStartDelayEvent[];
    lifecycleForceEvents = (forceResult.data ?? []) as ProjectForceMajeureEvent[];
  }
  const { data: taskData, error: taskError } = await workspace.supabase
    .from("project_tasks")
    .select("id, title, description, status, priority, due_date, progress_percent, assigned_to, planned_effort, planned_effort_unit")
    .eq("company_id", workspace.company.id)
    .eq("project_id", project.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(200);
  if (taskError) console.error("Project tasks load failed:", { code: taskError.code });
  const tasks = (taskData ?? []) as unknown as TaskRow[];
  const progressSummary = calculateWeightedProjectProgress(tasks);
  const progressIsComplete = !taskError && project.progress_estimation_complete && progressSummary.estimationComplete;

  let assignableMembers: ProjectAssignee[] = [];
  if (workspace.canAssignTasks) {
    const { data: memberRows, error: memberRowsError } = await workspace.supabase
      .from("company_memberships")
      .select("user_id")
      .eq("company_id", workspace.company.id)
      .eq("status", "active");

    if (memberRowsError) {
      console.error("Project assignees load failed:", { code: memberRowsError.code });
    } else {
      const memberIds = [...new Set((memberRows ?? []).map((member) => member.user_id))];
      if (memberIds.length > 0) {
        const { data: profileRows, error: profileRowsError } = await workspace.supabase
          .from("users")
          .select("id, full_name")
          .in("id", memberIds)
          .eq("status", "active")
          .order("full_name", { ascending: true });

        if (profileRowsError) {
          console.error("Project member profiles load failed:", { code: profileRowsError.code });
        } else {
          assignableMembers = (profileRows ?? []).map((member) => ({
            id: member.id,
            fullName: member.full_name,
          }));
        }
      }
    }
  }

  const canReadBudget = BUDGET_READ_ROLES.has(workspace.roleCode);
  let budget: BudgetRow | null = null;
  let budgetFailed = false;
  if (canReadBudget) {
    const { data, error } = await workspace.supabase
      .from("project_budgets")
      .select("budget_amount, currency_code, notes")
      .eq("company_id", workspace.company.id)
      .eq("project_id", project.id)
      .maybeSingle();
    if (error) {
      budgetFailed = true;
      console.error("Project budget load failed:", { code: error.code });
    } else {
      budget = data as BudgetRow | null;
    }
  }

  const companyQuery = "?company=" + encodeURIComponent(workspace.company.id);
  const projectType = project.project_type === "construction" ? t("types.construction") : t("types.project");
  const projectStatuses: Record<string, string> = {
    draft: t("projectStatuses.draft"), planned: t("projectStatuses.planned"), active: t("projectStatuses.active"),
    on_hold: t("projectStatuses.on_hold"), completed: t("projectStatuses.completed"), cancelled: t("projectStatuses.cancelled"),
  };
  const priorities: Record<string, string> = {
    low: tt("priorities.low"), normal: tt("priorities.normal"), high: tt("priorities.high"), urgent: tt("priorities.urgent"),
  };
  const taskStatuses: Record<string, string> = {
    todo: tt("statuses.todo"), in_progress: tt("statuses.in_progress"), blocked: tt("statuses.blocked"), done: tt("statuses.done"), cancelled: tt("statuses.cancelled"),
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow={t("eyebrow")}
        title={project.name}
        description={workspace.company.trade_name || workspace.company.legal_name}
        actions={<Link href={"/dashboard/projets" + companyQuery} className={SECONDARY_LINK}>{t("backToList")}</Link>}
      />

      {project.project_type === "construction" ? (
        <ProjectMarketLifecyclePanel
          companyId={workspace.company.id}
          projectId={project.id}
          canUpdate={workspace.canUpdate}
          currentDate={new Date().toISOString().slice(0, 10)}
          contractIssuedAt={project.contract_issued_at}
          notificationReceivedAt={project.notification_received_at}
          plannedStartDate={project.start_date}
          plannedEndDate={project.due_date}
          expectedStartDate={project.expected_start_date}
          actualStartDate={project.actual_start_date}
          delays={lifecycleDelays}
          forceMajeureEvents={lifecycleForceEvents}
          eventsLoadFailed={lifecycleLoadFailed}
        />
      ) : null}

      <section className="rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[var(--pg-accent)]">{projectType}</p>
            <h2 className="text-lg font-semibold text-[var(--pg-text)]">{t("overviewTitle")}</h2>
          </div>
          <span className="rounded-full border border-[var(--pg-border)] bg-[var(--pg-surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--pg-text)]">{projectStatuses[project.status] ?? project.status}</span>
        </div>
        {project.description ? <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[var(--pg-text-muted)]">{project.description}</p> : <p className="mt-4 text-sm text-[var(--pg-text-muted)]">{t("noDescription")}</p>}
        <dl className="mt-5 grid gap-4 border-t border-[var(--pg-border)] pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="text-xs text-[var(--pg-text-muted)]">{t("priorityLabel")}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{priorities[project.priority] ?? project.priority}</dd></div>
          <div><dt className="text-xs text-[var(--pg-text-muted)]">{t("startDateLabel")}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(project.start_date, locale, t("noDate"))}</dd></div>
          <div><dt className="text-xs text-[var(--pg-text-muted)]">{t("dueDateLabel")}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(project.due_date, locale, t("noDate"))}</dd></div>
          <div><dt className="text-xs text-[var(--pg-text-muted)]">{t("progressLabel")}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{progressIsComplete ? t("percent", { value: project.progress_percent }) : (taskError ? t("progressUnavailable") : t("progressIncomplete"))}</dd><div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--pg-surface-subtle)]"><div className="h-full rounded-full bg-[var(--pg-accent)]" style={{ width: project.progress_percent + "%" }} /></div></div>
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <section className="min-w-0 rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)]">
          <div className="border-b border-[var(--pg-border)] p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-[var(--pg-text)]">{t("tasksTitle")}</h2>
            <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{t("tasksDescription")}</p>
          </div>
          {taskError ? <p role="alert" className="m-5 rounded-md border border-[#E7CACA] bg-[#FAF0F0] p-4 text-sm text-[#963F3F]">{te("loadFailed")}</p> : tasks.length === 0 ? <p className="p-5 text-sm text-[var(--pg-text-muted)]">{t("noTasks")}</p> : (
            <ul className="divide-y divide-[var(--pg-border)]">
              {tasks.map((task) => {
                const canUpdateTask = task.status !== "cancelled" && (workspace.canUpdate || (workspace.roleCode === "employee" && task.assigned_to === workspace.user.id));
                return (
                  <li key={task.id} className="space-y-3 p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0"><h3 className="break-words font-semibold text-[var(--pg-text)]">{task.title}</h3>{task.description ? <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--pg-text-muted)]">{task.description}</p> : null}</div>
                      <span className="rounded-full border border-[var(--pg-border)] px-2.5 py-1 text-xs text-[var(--pg-text-muted)]">{taskStatuses[task.status] ?? task.status}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--pg-text-muted)]">
                      <span>{priorities[task.priority] ?? task.priority}</span>
                      <span>{t("dueDateLabel")}: {formatDate(task.due_date, locale, t("noDate"))}</span>
                      <span>{t("progressLabel")}: {t("percent", { value: task.progress_percent })}</span>
                      <span>{tt("assigneeLabel")}: {task.assigned_to === workspace.user.id ? tt("you") : task.assigned_to ? (assignableMembers.find((member) => member.id === task.assigned_to)?.fullName ?? tt("assigned")) : tt("unassigned")}</span>
                      <span>{tt("plannedEffortSummaryLabel")}: {task.planned_effort === null ? tt("plannedEffortMissing") : t("effortSummary", { amount: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(Number(task.planned_effort)), unit: tt(task.planned_effort_unit === "hour" ? "effortUnits.hour" : "effortUnits.day") })}</span>
                    </div>
                    {workspace.canUpdate && task.status !== "cancelled" ? (
                      <ProjectTaskEffortForm
                        companyId={workspace.company.id}
                        projectId={project.id}
                        taskId={task.id}
                        initialEffort={task.planned_effort === null ? "" : String(task.planned_effort)}
                        initialUnit={task.planned_effort_unit === "hour" ? "hour" : "day"}
                      />
                    ) : null}
                    {canUpdateTask ? <ProjectTaskProgressForm companyId={workspace.company.id} projectId={project.id} taskId={task.id} status={task.status === "cancelled" ? "todo" : task.status} progress={task.progress_percent} /> : <div className="h-2 overflow-hidden rounded-full bg-[var(--pg-surface-subtle)]"><div className="h-full rounded-full bg-[var(--pg-accent)]" style={{ width: task.progress_percent + "%" }} /></div>}
                  </li>
                );
              })}
            </ul>
          )}
          {workspace.canCreate ? <div className="border-t border-[var(--pg-border)] p-5 sm:p-6"><h3 className="mb-4 text-base font-semibold text-[var(--pg-text)]">{tt("newTaskTitle")}</h3><ProjectTaskForm
            companyId={workspace.company.id}
            projectId={project.id}
            currentUserId={workspace.user.id}
            canAssign={workspace.canAssignTasks}
            assignees={assignableMembers}
          /></div> : null}
        </section>

        <aside className="space-y-6">
          <section className="rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-[var(--pg-text)]">{t("budgetTitle")}</h2>
            {!canReadBudget ? <p className="mt-2 text-sm text-[var(--pg-text-muted)]">{t("budgetRestricted")}</p> : budgetFailed ? <p role="alert" className="mt-2 text-sm text-[#963F3F]">{t("budgetUnavailable")}</p> : budget ? <><p className="mt-3 text-2xl font-semibold tabular-nums text-[var(--pg-text)]">{formatAmount(budget.budget_amount, budget.currency_code, locale)}</p><p className="mt-1 text-xs text-[var(--pg-text-muted)]">{t("budgetAmountLabel")}</p>{budget.notes ? <p className="mt-4 whitespace-pre-wrap text-sm text-[var(--pg-text-muted)]">{budget.notes}</p> : null}</> : <p className="mt-2 text-sm text-[var(--pg-text-muted)]">{t("budgetNotConfigured")}</p>}
            {canReadBudget && workspace.canManageBudget && !budgetFailed ? (
              <div className="mt-5 border-t border-[var(--pg-border)] pt-5">
                <ProjectBudgetForm
                  companyId={workspace.company.id}
                  projectId={project.id}
                  currencyCode={workspace.company.default_currency}
                  initialAmount={budget ? String(budget.budget_amount) : ""}
                  initialNotes={budget?.notes ?? ""}
                />
              </div>
            ) : null}
          </section>
          <section className="rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[var(--pg-text)]">{t("accessTitle")}</h2>
            <p className="mt-2 text-sm text-[var(--pg-text-muted)]">{t("accessDescription")}</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
