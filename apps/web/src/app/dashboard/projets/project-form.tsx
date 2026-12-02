"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { createProject, type ProjectActionState } from "./actions";
import type { ProjectType } from "./workspace";

const INPUT_CLASS = "mt-1 block min-h-11 w-full rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-base text-[var(--pg-text)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const PRIMARY_BUTTON_CLASS = "inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--pg-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] disabled:cursor-not-allowed disabled:opacity-60";

export function ProjectForm({
  companyId,
  companyName,
  availableProjectTypes,
  cancelHref,
}: {
  companyId: string;
  companyName: string;
  availableProjectTypes: ProjectType[];
  cancelHref: string;
}) {
  const t = useTranslations("Projects.Form");
  const te = useTranslations("Projects.Errors");
  const [state, formAction, pending] = useActionState<ProjectActionState, FormData>(createProject, { error: null });
  const onlyType = availableProjectTypes.length === 1 ? availableProjectTypes[0] : null;

  return (
    <form action={formAction} autoComplete="off" className="space-y-7">
      <input type="hidden" name="company_id" value={companyId} />
      <section className="space-y-4 rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-[var(--pg-text)]">{t("informationTitle")}</h2>
          <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{t("company")}: {companyName}</p>
        </div>

        {state.error ? (
          <p role="alert" aria-live="polite" className="rounded-md border border-[#E7CACA] bg-[#FAF0F0] p-4 text-sm text-[#963F3F]">{te(state.error)}</p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-[var(--pg-text)] sm:col-span-2">
            {t("name")} *
            <input className={INPUT_CLASS} name="name" required minLength={2} maxLength={160} placeholder={t("namePlaceholder")} disabled={pending} />
          </label>

          <label className="text-sm font-medium text-[var(--pg-text)] sm:col-span-2">
            {t("descriptionLabel")}
            <textarea className={INPUT_CLASS + " min-h-28"} name="description" rows={4} maxLength={5000} placeholder={t("descriptionPlaceholder")} disabled={pending} />
          </label>

          <label className="text-sm font-medium text-[var(--pg-text)]">
            {t("projectType")}
            {onlyType ? (
              <>
                <input type="hidden" name="project_type" value={onlyType} />
                <span className={INPUT_CLASS + " flex items-center"}>{onlyType === "project" ? t("typeProject") : t("typeConstruction")}</span>
              </>
            ) : (
              <select className={INPUT_CLASS} name="project_type" required disabled={pending} defaultValue={availableProjectTypes[0]}>
                {availableProjectTypes.map((type) => (
                  <option key={type} value={type}>{type === "project" ? t("typeProject") : t("typeConstruction")}</option>
                ))}
              </select>
            )}
          </label>

          <label className="text-sm font-medium text-[var(--pg-text)]">
            {t("priority")}
            <select className={INPUT_CLASS} name="priority" defaultValue="normal" disabled={pending}>
              <option value="low">{t("priorityLow")}</option>
              <option value="normal">{t("priorityNormal")}</option>
              <option value="high">{t("priorityHigh")}</option>
              <option value="urgent">{t("priorityUrgent")}</option>
            </select>
          </label>

          <label className="text-sm font-medium text-[var(--pg-text)]">
            {t("startDate")}
            <input className={INPUT_CLASS} type="date" name="start_date" disabled={pending} />
          </label>

          <label className="text-sm font-medium text-[var(--pg-text)]">
            {t("dueDate")}
            <input className={INPUT_CLASS} type="date" name="due_date" disabled={pending} />
          </label>
        </div>
      </section>

      <section className="rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--pg-text)]">{t("responsibleTitle")}</h2>
        <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{t("responsibleDescription")}</p>
      </section>

      <div className="border-t border-[var(--pg-border)] pt-5">
        <p className="mb-4 text-sm leading-6 text-[var(--pg-text-muted)]">{t("saveNotice")}</p>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={PRIMARY_BUTTON_CLASS} disabled={pending}>{pending ? t("saving") : t("submit")}</button>
          <Link href={cancelHref} className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-4 py-2 text-sm font-medium text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]">{t("cancel")}</Link>
        </div>
      </div>
    </form>
  );
}