"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { createProjectTask, type ProjectTaskActionState } from "./task-actions";

const INPUT_CLASS = "mt-1 block min-h-11 w-full rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-base text-[var(--pg-text)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const BUTTON_CLASS = "inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--pg-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] disabled:cursor-not-allowed disabled:opacity-60";

type ProjectAssignee = { id: string; fullName: string };

export function ProjectTaskForm({
  companyId,
  projectId,
  currentUserId,
  canAssign,
  assignees,
}: {
  companyId: string;
  projectId: string;
  currentUserId: string;
  canAssign: boolean;
  assignees: ProjectAssignee[];
}) {
  const t = useTranslations("Projects.Tasks");
  const te = useTranslations("Projects.TaskErrors");
  const [state, formAction, pending] = useActionState<ProjectTaskActionState, FormData>(createProjectTask, { error: null, success: false });

  return (
    <form action={formAction} autoComplete="off" className="space-y-4">
      <input type="hidden" name="company_id" value={companyId} />
      <input type="hidden" name="project_id" value={projectId} />
      {state.error ? <p role="alert" aria-live="polite" className="rounded-md border border-[#E7CACA] bg-[#FAF0F0] p-3 text-sm text-[#963F3F]">{te(state.error)}</p> : null}
      {state.success ? <p role="status" aria-live="polite" className="rounded-md border border-[#CFE0D4] bg-[#EEF5F0] p-3 text-sm text-[#285C45]">{t("createdSuccess")}</p> : null}
      <label className="block text-sm font-medium text-[var(--pg-text)]">
        {t("titleLabel")} *
        <input className={INPUT_CLASS} name="title" required minLength={2} maxLength={200} placeholder={t("titlePlaceholder")} disabled={pending} />
      </label>
      <label className="block text-sm font-medium text-[var(--pg-text)]">
        {t("descriptionLabel")}
        <textarea className={INPUT_CLASS + " min-h-24"} name="description" rows={3} maxLength={5000} placeholder={t("descriptionPlaceholder")} disabled={pending} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[var(--pg-text)]">
          {t("priorityLabel")}
          <select className={INPUT_CLASS} name="priority" defaultValue="normal" disabled={pending}>
            <option value="low">{t("priorities.low")}</option>
            <option value="normal">{t("priorities.normal")}</option>
            <option value="high">{t("priorities.high")}</option>
            <option value="urgent">{t("priorities.urgent")}</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-[var(--pg-text)]">
          {t("dueDateLabel")}
          <input className={INPUT_CLASS} type="date" name="due_date" disabled={pending} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[var(--pg-text)]">
          {t("plannedEffortLabel")} *
          <input className={INPUT_CLASS} type="number" name="planned_effort" min="0.01" max="9999999999.99" step="0.01" required placeholder={t("plannedEffortPlaceholder")} disabled={pending} />
        </label>
        <label className="block text-sm font-medium text-[var(--pg-text)]">
          {t("plannedEffortUnitLabel")}
          <select className={INPUT_CLASS} name="planned_effort_unit" defaultValue="day" disabled={pending}>
            <option value="hour">{t("effortUnits.hour")}</option>
            <option value="day">{t("effortUnits.day")}</option>
          </select>
        </label>
      </div>
      <p className="text-xs text-[var(--pg-text-muted)]">{t("plannedEffortHelp")}</p>
      {canAssign ? (
        <label className="block text-sm font-medium text-[var(--pg-text)]">
          {t("assignToLabel")}
          <select className={INPUT_CLASS} name="assigned_to" defaultValue={currentUserId} disabled={pending}>
            <option value={currentUserId}>{t("you")}</option>
            {assignees.filter((member) => member.id !== currentUserId).map((member) => (
              <option key={member.id} value={member.id}>{member.fullName}</option>
            ))}
          </select>
          <span className="mt-1 block text-xs font-normal text-[var(--pg-text-muted)]">{t("assignmentNotice")}</span>
        </label>
      ) : (
        <>
          <input type="hidden" name="assigned_to" value={currentUserId} />
          <p className="text-xs text-[var(--pg-text-muted)]">{t("selfAssignmentNotice")}</p>
        </>
      )}
      <button type="submit" className={BUTTON_CLASS} disabled={pending}>{pending ? t("saving") : t("createTask")}</button>
    </form>
  );
}
