import Link from "next/link";
import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ProjectCompanyChooser } from "./company-chooser";
import { getProjectWorkspace } from "./workspace";

export const instant = false;

type Props = { searchParams: Promise<{ company?: string; status?: string; success?: string }> };
type ProjectRow = {
  id: string;
  name: string;
  project_type: "project" | "construction";
  status: string;
  priority: string;
  start_date: string | null;
  due_date: string | null;
  progress_percent: number;
  progress_estimation_complete: boolean;
};

const PRIMARY_LINK = "inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--pg-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const SECONDARY_LINK = "inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-sm font-medium text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const STATUSES = ["draft", "planned", "active", "on_hold", "completed", "cancelled"] as const;

function formatDate(value: string | null, locale: string, fallback: string) {
  if (!value) return fallback;
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return fallback;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(parts[0], parts[1] - 1, parts[2]));
}

export default async function ProjectsPage({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const locale = await getLocale();
  const t = await getTranslations("Projects.List");
  const te = await getTranslations("Projects.Errors");
  const workspace = await getProjectWorkspace(params.company);

  if (workspace.status === "choose") {
    return <ProjectCompanyChooser companies={workspace.companies} labels={{ title: t("selectCompanyTitle"), description: t("selectCompanyDescription"), open: t("openCompany"), back: t("backDashboard") }} />;
  }
  if (workspace.status !== "ready") {
    const message = workspace.status === "error" || workspace.status === "denied" || workspace.status === "unavailable" ? workspace.message : te("loadFailed");
    return <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8"><PageHeader eyebrow={t("eyebrow")} title={t("title")} /><p role="alert" className="rounded-md border border-[var(--pg-border)] bg-[var(--pg-surface)] p-4 text-sm text-[var(--pg-text)]">{message}</p><Link href="/dashboard" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-[var(--pg-accent)]">{t("backDashboard")}</Link></main>;
  }
  if (!workspace.canRead) {
    return <main className="mx-auto w-full max-w-5xl px-4 py-10"><PageHeader eyebrow={t("eyebrow")} title={t("title")} /><p role="alert" className="rounded-md border border-[var(--pg-border)] bg-[var(--pg-surface)] p-4 text-sm">{te("readDenied")}</p></main>;
  }

  const selectedStatus = STATUSES.includes(params.status as (typeof STATUSES)[number]) ? params.status as (typeof STATUSES)[number] : "all";
  let query = workspace.supabase
    .from("projects")
    .select("id, name, project_type, status, priority, start_date, due_date, progress_percent, progress_estimation_complete")
    .eq("company_id", workspace.company.id)
    .order("updated_at", { ascending: false })
    .limit(100);
  if (selectedStatus !== "all") query = query.eq("status", selectedStatus);
  const { data, error } = await query;

  if (error) {
    console.error("Project list failed:", { code: error.code });
    return <main className="mx-auto w-full max-w-5xl px-4 py-10"><PageHeader eyebrow={t("eyebrow")} title={t("title")} /><p role="alert" className="rounded-md border border-[#E7CACA] bg-[#FAF0F0] p-4 text-sm text-[#963F3F]">{te("loadFailed")}</p></main>;
  }

  const projects = (data ?? []) as unknown as ProjectRow[];
  const companyQuery = "?company=" + encodeURIComponent(workspace.company.id);
  const statusLabels: Record<string, string> = {
    draft: t("statuses.draft"), planned: t("statuses.planned"), active: t("statuses.active"),
    on_hold: t("statuses.on_hold"), completed: t("statuses.completed"), cancelled: t("statuses.cancelled"),
  };
  const typeLabels = { project: t("types.project"), construction: t("types.construction") };
  const priorityLabels: Record<string, string> = {
    low: t("priorities.low"), normal: t("priorities.normal"), high: t("priorities.high"), urgent: t("priorities.urgent"),
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description", { company: workspace.company.trade_name || workspace.company.legal_name })}
        actions={<>
          {workspace.canCreate ? <Link href={"/dashboard/projets/nouveau" + companyQuery} className={PRIMARY_LINK}>{t("newProject")}</Link> : null}
          {workspace.companies.filter((company) => company.activity_codes.includes("projects") || company.activity_codes.includes("btp")).length > 1 ? <Link href="/dashboard/projets" className={SECONDARY_LINK}>{t("changeCompany")}</Link> : null}
        </>}
      />

      {params.success === "created" ? <p role="status" aria-live="polite" className="mb-5 rounded-md border border-[#CFE0D4] bg-[#EEF5F0] p-4 text-sm text-[#285C45]">{t("savedSuccess")}</p> : null}

      <section className="overflow-hidden rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)]">
        <div className="flex flex-col gap-4 border-b border-[var(--pg-border)] p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div>
            <h2 className="text-lg font-semibold text-[var(--pg-text)]">{t("sectionTitle")}</h2>
            <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{t("sectionDescription")}</p>
          </div>
          <form method="get" className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="company" value={workspace.company.id} />
            <label className="text-sm font-medium text-[var(--pg-text)]">
              {t("filters.label")}
              <select name="status" defaultValue={selectedStatus} className="mt-1 block min-h-11 rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-sm">
                <option value="all">{t("filters.all")}</option>
                {STATUSES.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
              </select>
            </label>
            <button type="submit" className={SECONDARY_LINK}>{t("filters.apply")}</button>
          </form>
        </div>

        {projects.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              title={t("emptyTitle")}
              description={workspace.canCreate ? t("emptyDescription") : t("emptyReadOnly")}
              action={workspace.canCreate ? <Link href={"/dashboard/projets/nouveau" + companyQuery} className={PRIMARY_LINK}>{t("newProject")}</Link> : undefined}
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <thead className="bg-[var(--pg-surface-subtle)] text-xs font-medium text-[var(--pg-text-muted)]"><tr>
                  <th scope="col" className="px-5 py-3 font-semibold">{t("columns.name")}</th>
                  <th scope="col" className="px-5 py-3 font-semibold">{t("columns.type")}</th>
                  <th scope="col" className="px-5 py-3 font-semibold">{t("columns.status")}</th>
                  <th scope="col" className="px-5 py-3 font-semibold">{t("columns.priority")}</th>
                  <th scope="col" className="px-5 py-3 font-semibold">{t("columns.progress")}</th>
                  <th scope="col" className="px-5 py-3 font-semibold">{t("columns.dueDate")}</th>
                </tr></thead>
                <tbody>{projects.map((project) => <tr key={project.id} className="border-t border-[var(--pg-border)] align-middle hover:bg-[var(--pg-surface-subtle)]">
                  <td className="max-w-sm px-5 py-4"><Link href={"/dashboard/projets/" + project.id + companyQuery} className="block break-words font-medium text-[var(--pg-accent)] underline-offset-4 hover:underline">{project.name}</Link></td>
                  <td className="px-5 py-4 text-[var(--pg-text-muted)]">{typeLabels[project.project_type]}</td>
                  <td className="px-5 py-4 text-[var(--pg-text-muted)]">{statusLabels[project.status] ?? project.status}</td>
                  <td className="px-5 py-4 text-[var(--pg-text-muted)]">{priorityLabels[project.priority] ?? project.priority}</td>
                  <td className="px-5 py-4"><div className="flex items-center gap-2"><div className="h-2 w-24 overflow-hidden rounded-full bg-[var(--pg-surface-subtle)]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={project.progress_percent} aria-label={t("columns.progress")}><div className="h-full rounded-full bg-[var(--pg-accent)]" style={{ width: project.progress_percent + "%" }} /></div><span className="tabular-nums text-[var(--pg-text-muted)]">{project.progress_estimation_complete ? t("percent", { value: project.progress_percent }) : t("progressAwaitingEffort")}</span></div></td>
                  <td className="whitespace-nowrap px-5 py-4 text-[var(--pg-text-muted)]">{formatDate(project.due_date, locale, t("noDate"))}</td>
                </tr>)}</tbody>
              </table>
            </div>
            <ul className="divide-y divide-[var(--pg-border)] md:hidden">{projects.map((project) => <li key={project.id} className="space-y-2 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="font-semibold text-[var(--pg-text)]"><Link href={"/dashboard/projets/" + project.id + companyQuery} className="underline-offset-4 hover:underline">{project.name}</Link></h3><span className="text-xs text-[var(--pg-text-muted)]">{statusLabels[project.status] ?? project.status}</span></div>
              <p className="text-sm text-[var(--pg-text-muted)]">{typeLabels[project.project_type]} Â· {priorityLabels[project.priority] ?? project.priority}</p>
              <div className="flex items-center justify-between gap-3 text-xs text-[var(--pg-text-muted)]"><span>{t("columns.progress")}: {project.progress_estimation_complete ? t("percent", { value: project.progress_percent }) : t("progressAwaitingEffort")}</span><span>{t("columns.dueDate")}: {formatDate(project.due_date, locale, t("noDate"))}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--pg-surface-subtle)]"><div className="h-full rounded-full bg-[var(--pg-accent)]" style={{ width: project.progress_percent + "%" }} /></div>
            </li>)}</ul>
          </>
        )}
      </section>
      {projects.length > 0 ? <p className="mt-3 text-xs text-[var(--pg-text-muted)]">{t("showingLimit")}</p> : null}
    </main>
  );
}