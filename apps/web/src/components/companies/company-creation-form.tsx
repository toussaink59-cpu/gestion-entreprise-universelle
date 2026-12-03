
import type { Locale } from "@/i18n/locale";

type CompanyCreationAction = (formData: FormData) => void | Promise<void>;

type CompanyCreationLabels = {
  legalName: string;
  legalPlaceholder: string;
  tradeName: string;
  optional: string;
  tradePlaceholder: string;
  activitiesTitle: string;
  activitiesDescription: string;
  btp: string;
  commerce: string;
  projects: string;
};

const INPUT =
  "mt-2 block min-h-11 w-full rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2.5 text-base text-[var(--pg-text)] outline-none focus-visible:border-[var(--pg-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";

const BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--pg-accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";

const CHECKBOX =
  "mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--pg-control-border)] accent-[var(--pg-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";

export function CompanyCreationForm({
  action,
  submitLabel,
  locale = "fr",
  labels,
  showActivities,
}: {
  action: CompanyCreationAction;
  submitLabel: string;
  locale?: Locale;
  labels: CompanyCreationLabels;
  showActivities: boolean;
}) {
  const activities = [
    { value: "btp", label: labels.btp },
    { value: "commerce", label: labels.commerce },
    { value: "projects", label: labels.projects },
  ] as const;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />

      <div>
        <label
          htmlFor="company-legal-name"
          className="block text-sm font-semibold text-[var(--pg-text)]"
        >
          {labels.legalName}
        </label>
        <input
          id="company-legal-name"
          className={INPUT}
          name="legal_name"
          type="text"
          autoComplete="organization"
          minLength={2}
          maxLength={200}
          required
          placeholder={labels.legalPlaceholder}
        />
      </div>

      <div>
        <label
          htmlFor="company-trade-name"
          className="block text-sm font-semibold text-[var(--pg-text)]"
        >
          {labels.tradeName}
          <span className="ml-1 font-normal text-[var(--pg-text-muted)]">
            {labels.optional}
          </span>
        </label>
        <input
          id="company-trade-name"
          className={INPUT}
          name="trade_name"
          type="text"
          autoComplete="organization"
          minLength={2}
          maxLength={200}
          placeholder={labels.tradePlaceholder}
        />
      </div>

      {showActivities ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[var(--pg-text)]">
            {labels.activitiesTitle}
          </legend>

          <p
            id="company-activities-description"
            className="text-sm leading-6 text-[var(--pg-text-muted)]"
          >
            {labels.activitiesDescription}
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {activities.map((activity) => (
              <label
                key={activity.value}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-4 py-3 text-sm font-medium text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)]"
              >
                <input
                  type="checkbox"
                  name="activity_codes"
                  value={activity.value}
                  aria-describedby="company-activities-description"
                  className={CHECKBOX}
                />
                <span>{activity.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <button type="submit" className={BUTTON}>
        {submitLabel}
      </button>
    </form>
  );
}
