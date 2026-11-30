"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { updateProjectTaskEffort, type ProjectTaskEffortActionState } from "./task-effort-actions";

const INPUT_CLASS = "mt-1 block min-h-10 w-full rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-sm text-[var(--pg-text)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const BUTTON_CLASS = "inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-xs font-medium text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-60";

export function ProjectTaskEffortForm({
  companyId,
  projectId,
  taskId,
  initialEffort,
  initialUnit,
}: {
  companyId: string;
  projectId: string;
  taskId: string;
  initialEffort: string;
  initialUnit: "hour" | "day";
}) {
  const t = useTranslations("Projects.EffortForm");
  const te = useTranslations("Projects.EffortErrors");
  const [state, formAction, pending] = useActionState<ProjectTaskEffortActionState, FormData>(
    updateProjectTaskEffort,
    { error: null, success: false },
  );

  return (
    <form action={formAction} className="grid gap-2 rounded-md border border-[var(--pg-border)] bg-[var(--pg-surface-subtle)] p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
      <input type="hidden" name="company_id" value={companyId} />
      <input type="hidden" name="project_id" value={projectId} />
      <input type="hidden" name="task_id" value={taskId} />
      <label className="text-xs font-medium text-[var(--pg-text)]">
        {t("amountLabel")}
        <input className={INPUT_CLASS} type="number" name="planned_effort" min="0.01" max="9999999999.99" step="0.01" required defaultValue={initialEffort} disabled={pending} />
      </label>
      <label className="text-xs font-medium text-[var(--pg-text)]">
        {t("unitLabel")}
        <select className={INPUT_CLASS} name="planned_effort_unit" defaultValue={initialUnit} disabled={pending}>
          <option value="hour">{t("hours")}</option>
          <option value="day">{t("days")}</option>
        </select>
      </label>
      <button type="submit" className={BUTTON_CLASS} disabled={pending}>{pending ? t("saving") : t("save")}</button>
      {state.error ? <p role="alert" className="text-xs text-[#963F3F] sm:col-span-3">{te(state.error)}</p> : null}
      {state.success ? <p role="status" className="text-xs text-[#285C45] sm:col-span-3">{t("savedSuccess")}</p> : null}
    </form>
  );
}
