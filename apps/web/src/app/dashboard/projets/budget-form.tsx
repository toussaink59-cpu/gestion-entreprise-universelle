"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { saveProjectBudget, type ProjectBudgetActionState } from "./budget-actions";

const INPUT_CLASS = "mt-1 block min-h-11 w-full rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-base text-[var(--pg-text)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const BUTTON_CLASS = "inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--pg-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] disabled:cursor-not-allowed disabled:opacity-60";

export function ProjectBudgetForm({
  companyId,
  projectId,
  currencyCode,
  initialAmount,
  initialNotes,
}: {
  companyId: string;
  projectId: string;
  currencyCode: string;
  initialAmount: string;
  initialNotes: string;
}) {
  const t = useTranslations("Projects.BudgetForm");
  const te = useTranslations("Projects.BudgetErrors");
  const [state, formAction, pending] = useActionState<ProjectBudgetActionState, FormData>(
    saveProjectBudget,
    { error: null, success: false },
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="company_id" value={companyId} />
      <input type="hidden" name="project_id" value={projectId} />
      {state.error ? <p role="alert" aria-live="polite" className="rounded-md border border-[#E7CACA] bg-[#FAF0F0] p-3 text-sm text-[#963F3F]">{te(state.error)}</p> : null}
      {state.success ? <p role="status" aria-live="polite" className="rounded-md border border-[#CFE0D4] bg-[#EEF5F0] p-3 text-sm text-[#285C45]">{t("savedSuccess")}</p> : null}
      <label className="block text-sm font-medium text-[var(--pg-text)]">
        {t("amountLabel", { currency: currencyCode })}
        <input
          className={INPUT_CLASS}
          type="text"
          inputMode="decimal"
          name="budget_amount"
          required
          maxLength={15}
          pattern="(?:0|[1-9][0-9]{0,11})(?:[.,][0-9]{1,2})?"
          defaultValue={initialAmount}
          placeholder={t("amountPlaceholder")}
          disabled={pending}
        />
      </label>
      <label className="block text-sm font-medium text-[var(--pg-text)]">
        {t("notesLabel")}
        <textarea
          className={INPUT_CLASS + " min-h-20"}
          name="notes"
          rows={3}
          maxLength={2000}
          defaultValue={initialNotes}
          placeholder={t("notesPlaceholder")}
          disabled={pending}
        />
      </label>
      <button type="submit" className={BUTTON_CLASS} disabled={pending}>
        {pending ? t("saving") : t("save")}
      </button>
    </form>
  );
}
