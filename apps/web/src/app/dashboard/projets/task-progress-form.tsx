"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { updateProjectTaskProgress, type ProjectTaskActionState } from "./task-actions";

type TaskStatus = "todo" | "in_progress" | "blocked" | "done";
const INPUT_CLASS = "mt-1 block min-h-10 w-full rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-sm text-[var(--pg-text)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const BUTTON_CLASS = "inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-sm font-medium text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-60";

export function ProjectTaskProgressForm({
  companyId,
  projectId,
  taskId,
  status,
  progress,
}: {
  companyId: string;
  projectId: string;
  taskId: string;
  status: TaskStatus;
  progress: number;
}) {
  const t = useTranslations("Projects.Tasks");
  const te = useTranslations("Projects.TaskErrors");
  const [state, formAction, pending] = useActionState<ProjectTaskActionState, FormData>(updateProjectTaskProgress, { error: null, success: false });

  return (
    <form action={formAction} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_110px_auto] sm:items-end">
      <input type="hidden" name="company_id" value={companyId} />
      <input type="hidden" name="project_id" value={projectId} />
      <input type="hidden" name="task_id" value={taskId} />
      <label className="text-xs font-medium text-[var(--pg-text-muted)]">
        {t("statusLabel")}
        <select className={INPUT_CLASS} name="status" defaultValue={status} disabled={pending}>
          <option value="todo">{t("statuses.todo")}</option>
          <option value="in_progress">{t("statuses.in_progress")}</option>
          <option value="blocked">{t("statuses.blocked")}</option>
          <option value="done">{t("statuses.done")}</option>
        </select>
      </label>
      <label className="text-xs font-medium text-[var(--pg-text-muted)]">
        {t("progressLabel")}
        <input className={INPUT_CLASS} type="number" name="progress_percent" min={0} max={100} step={1} defaultValue={progress} disabled={pending} />
      </label>
      <button type="submit" className={BUTTON_CLASS} disabled={pending}>{pending ? t("updating") : t("updateTask")}</button>
      {state.error ? <p role="alert" className="text-xs text-[#963F3F] sm:col-span-3">{te(state.error)}</p> : null}
      {state.success ? <p role="status" className="text-xs text-[#285C45] sm:col-span-3">{t("updatedSuccess")}</p> : null}
      <p className="text-xs text-[var(--pg-text-muted)] sm:col-span-3">{t("doneProgressHint")}</p>
    </form>
  );
}
