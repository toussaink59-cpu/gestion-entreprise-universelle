"use client";

import { useActionState } from "react";
import { useLocale } from "next-intl";
import {
  confirmProjectActualStart,
  recordProjectForceMajeure,
  recordProjectStartPostponement,
  saveProjectContractDetails,
  type MarketLifecycleActionState,
  type MarketLifecycleError,
} from "./market-lifecycle-actions";
import { MARKET_LIFECYCLE_COPY } from "./market-lifecycle-copy";

export type ProjectStartDelayEvent = {
  id: string;
  previous_expected_start_date: string;
  new_expected_start_date: string;
  reason: string;
  created_at: string;
};

export type ProjectForceMajeureEvent = {
  id: string;
  event_date: string;
  description: string;
  work_impact: string;
  letter_sent_at: string;
  letter_recipient: string;
  letter_reference: string | null;
  letter_summary: string | null;
  created_at: string;
};

type Props = {
  companyId: string;
  projectId: string;
  canUpdate: boolean;
  currentDate: string;
  contractIssuedAt: string | null;
  notificationReceivedAt: string | null;
  plannedStartDate: string | null;
  plannedEndDate: string | null;
  expectedStartDate: string | null;
  actualStartDate: string | null;
  delays: ProjectStartDelayEvent[];
  forceMajeureEvents: ProjectForceMajeureEvent[];
  eventsLoadFailed: boolean;
};

const INPUT_CLASS = "mt-1 block min-h-11 w-full rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-base text-[var(--pg-text)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const TEXTAREA_CLASS = "mt-1 block min-h-24 w-full rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-sm text-[var(--pg-text)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const BUTTON_CLASS = "inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--pg-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY_BUTTON_CLASS = "inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-4 py-2 text-sm font-medium text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-60";

function formatDate(value: string | null, locale: string, fallback = "—") {
  if (!value) return fallback;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return fallback;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(year, month - 1, day));
}

function nextIsoDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}

type FeedbackCopy = { saved: string; errors: Record<MarketLifecycleError, string> };

function Feedback({ state, copy }: { state: MarketLifecycleActionState; copy: FeedbackCopy }) {
  if (state.error) {
    return <p role="alert" className="rounded-md border border-[#E7CACA] bg-[#FAF0F0] p-3 text-sm text-[#963F3F]">{copy.errors[state.error]}</p>;
  }
  if (state.success) {
    return <p role="status" className="rounded-md border border-[var(--pg-border)] bg-[var(--pg-surface-subtle)] p-3 text-sm text-[var(--pg-text)]">{copy.saved}</p>;
  }
  return null;
}

export function ProjectMarketLifecyclePanel(props: Props) {
  const locale = useLocale();
  const copy = MARKET_LIFECYCLE_COPY[locale === "en" ? "en" : "fr"];
  const [contractState, contractAction, contractPending] = useActionState<MarketLifecycleActionState, FormData>(
    saveProjectContractDetails,
    { error: null, success: false },
  );
  const [delayState, delayAction, delayPending] = useActionState<MarketLifecycleActionState, FormData>(
    recordProjectStartPostponement,
    { error: null, success: false },
  );
  const [startState, startAction, startPending] = useActionState<MarketLifecycleActionState, FormData>(
    confirmProjectActualStart,
    { error: null, success: false },
  );
  const [forceState, forceAction, forcePending] = useActionState<MarketLifecycleActionState, FormData>(
    recordProjectForceMajeure,
    { error: null, success: false },
  );

  const currentExpectedStart = props.notificationReceivedAt
    ? props.expectedStartDate ?? props.plannedStartDate
    : null;
  const startDateReached = Boolean(currentExpectedStart && props.currentDate >= currentExpectedStart);
  const latestRelevantDate = currentExpectedStart && currentExpectedStart > props.currentDate
    ? currentExpectedStart
    : props.currentDate;
  const minimumNewExpectedStart = nextIsoDate(latestRelevantDate);
  const started = Boolean(props.actualStartDate);
  const hasForceMajeure = props.forceMajeureEvents.length > 0;
  const status = started
    ? copy.statuses.started
    : hasForceMajeure
      ? copy.statuses.forceMajeure
      : !props.contractIssuedAt
        ? copy.statuses.contractMissing
        : !props.notificationReceivedAt
          ? copy.statuses.awaitingNotification
          : startDateReached
            ? copy.statuses.confirmStart
            : copy.statuses.scheduled;

  return (
    <section className="space-y-5 rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="text-lg font-semibold text-[var(--pg-text)]">{copy.title}</h2>
          <p className="text-sm text-[var(--pg-text-muted)]">{copy.description}</p>
        </div>
        <span className="rounded-full border border-[var(--pg-border)] bg-[var(--pg-surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--pg-text)]">
          {copy.statusLabel}: {status}
        </span>
      </div>

      {props.eventsLoadFailed ? (
        <p role="alert" className="rounded-md border border-[#E7CACA] bg-[#FAF0F0] p-3 text-sm text-[#963F3F]">{copy.loadFailed}</p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-lg border border-[var(--pg-border)] p-4">
          <div>
            <h3 className="font-semibold text-[var(--pg-text)]">{copy.contractTitle}</h3>
            <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{copy.contractHelp}</p>
          </div>
          {props.canUpdate ? (
            <form action={contractAction} className="space-y-3">
              <input type="hidden" name="company_id" value={props.companyId} />
              <input type="hidden" name="project_id" value={props.projectId} />
              <label className="block text-sm font-medium text-[var(--pg-text)]">
                {copy.contractDate}
                <input className={INPUT_CLASS} type="date" name="contract_issued_at" required max={props.currentDate} disabled={Boolean(props.notificationReceivedAt)} defaultValue={props.contractIssuedAt ?? ""} />
                {props.notificationReceivedAt ? <input type="hidden" name="contract_issued_at" value={props.contractIssuedAt ?? ""} /> : null}
              </label>
              {!props.notificationReceivedAt ? (
                <>
                  <p className="pt-1 text-sm font-semibold text-[var(--pg-text)]">{copy.notificationDate}</p>
                  <label className="block text-sm font-medium text-[var(--pg-text)]">
                    {copy.notificationDate}
                    <input className={INPUT_CLASS} type="date" name="notification_received_at" max={props.currentDate} defaultValue="" />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-[var(--pg-text)]">
                      {copy.plannedStart}
                      <input className={INPUT_CLASS} type="date" name="start_date" defaultValue="" />
                    </label>
                    <label className="block text-sm font-medium text-[var(--pg-text)]">
                      {copy.plannedEnd}
                      <input className={INPUT_CLASS} type="date" name="due_date" defaultValue="" />
                    </label>
                  </div>
                  <p className="text-xs text-[var(--pg-text-muted)]">{copy.notificationHelp}</p>
                </>
              ) : (
                <dl className="grid gap-3 border-t border-[var(--pg-border)] pt-3 sm:grid-cols-2">
                  <div><dt className="text-xs text-[var(--pg-text-muted)]">{copy.notificationDate}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(props.notificationReceivedAt, locale)}</dd></div>
                  <div><dt className="text-xs text-[var(--pg-text-muted)]">{copy.plannedStart}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(props.plannedStartDate, locale)}</dd></div>
                  <div><dt className="text-xs text-[var(--pg-text-muted)]">{copy.plannedEnd}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(props.plannedEndDate, locale)}</dd></div>
                </dl>
              )}
              <Feedback state={contractState} copy={copy} />
              <button className={BUTTON_CLASS} type="submit" disabled={contractPending}>
                {contractPending ? "…" : copy.saveContract}
              </button>
            </form>
          ) : (
            <dl className="grid gap-3 sm:grid-cols-2">
              <div><dt className="text-xs text-[var(--pg-text-muted)]">{copy.contractDate}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(props.contractIssuedAt, locale)}</dd></div>
              <div><dt className="text-xs text-[var(--pg-text-muted)]">{copy.notificationDate}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(props.notificationReceivedAt, locale)}</dd></div>
              <div><dt className="text-xs text-[var(--pg-text-muted)]">{copy.plannedStart}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(props.plannedStartDate, locale)}</dd></div>
              <div><dt className="text-xs text-[var(--pg-text-muted)]">{copy.plannedEnd}</dt><dd className="mt-1 text-sm font-medium text-[var(--pg-text)]">{formatDate(props.plannedEndDate, locale)}</dd></div>
            </dl>
          )}
        </div>

        <div className="space-y-4 rounded-lg border border-[var(--pg-border)] p-4">
          <div>
            <h3 className="font-semibold text-[var(--pg-text)]">{copy.actualStartTitle}</h3>
            <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{copy.actualStartHelp}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--pg-text-muted)]">{copy.currentExpectedStart}</p>
            <p className="mt-1 text-base font-semibold text-[var(--pg-text)]">{formatDate(currentExpectedStart, locale)}</p>
          </div>
          {started ? (
            <div className="rounded-md border border-[var(--pg-border)] bg-[var(--pg-surface-subtle)] p-3">
              <p className="text-sm font-medium text-[var(--pg-text)]">{copy.statuses.started}</p>
              <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{formatDate(props.actualStartDate, locale)}</p>
            </div>
          ) : !props.notificationReceivedAt ? (
            <p className="text-sm text-[var(--pg-text-muted)]">{copy.statuses.awaitingNotification}</p>
          ) : startDateReached && props.canUpdate ? (
            <form action={startAction} className="space-y-3">
              <input type="hidden" name="company_id" value={props.companyId} />
              <input type="hidden" name="project_id" value={props.projectId} />
              <label className="block text-sm font-medium text-[var(--pg-text)]">
                {copy.actualStartDate}
                <input className={INPUT_CLASS} type="date" name="actual_start_date" required min={currentExpectedStart ?? undefined} max={props.currentDate} defaultValue={props.currentDate} />
              </label>
              <Feedback state={startState} copy={copy} />
              <button className={BUTTON_CLASS} type="submit" disabled={startPending}>
                {startPending ? "…" : copy.confirmStartButton}
              </button>
            </form>
          ) : startDateReached ? (
            <p className="text-sm text-[var(--pg-text-muted)]">{copy.statuses.confirmStart}</p>
          ) : (
            <p className="text-sm text-[var(--pg-text-muted)]">{copy.statuses.scheduled}</p>
          )}
        </div>
      </div>

      {props.notificationReceivedAt && !started && props.canUpdate ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {startDateReached ? (
            <div className="space-y-4 rounded-lg border border-[var(--pg-border)] p-4">
              <div>
                <h3 className="font-semibold text-[var(--pg-text)]">{copy.postponeTitle}</h3>
                <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{copy.postponeHelp}</p>
              </div>
              <form action={delayAction} className="space-y-3">
                <input type="hidden" name="company_id" value={props.companyId} />
                <input type="hidden" name="project_id" value={props.projectId} />
                <label className="block text-sm font-medium text-[var(--pg-text)]">
                  {copy.postponeReason}
                  <textarea className={TEXTAREA_CLASS} name="reason" minLength={10} maxLength={2000} required placeholder={copy.postponeReasonPlaceholder} />
                </label>
                <label className="block text-sm font-medium text-[var(--pg-text)]">
                  {copy.newExpectedStart}
                  <input className={INPUT_CLASS} type="date" name="new_expected_start_date" min={minimumNewExpectedStart} required />
                </label>
                <Feedback state={delayState} copy={copy} />
                <button className={SECONDARY_BUTTON_CLASS} type="submit" disabled={delayPending}>
                  {delayPending ? "…" : copy.savePostponement}
                </button>
              </form>
            </div>
          ) : null}

          <div className="space-y-4 rounded-lg border border-[var(--pg-border)] p-4">
            <div>
              <h3 className="font-semibold text-[var(--pg-text)]">{copy.forceTitle}</h3>
              <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{copy.forceHelp}</p>
            </div>
            <form action={forceAction} className="space-y-3">
              <input type="hidden" name="company_id" value={props.companyId} />
              <input type="hidden" name="project_id" value={props.projectId} />
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium text-[var(--pg-text)]">
                  {copy.eventDate}
                  <input className={INPUT_CLASS} type="date" name="event_date" min={props.notificationReceivedAt ?? undefined} max={props.currentDate} required />
                </label>
                <label className="block text-sm font-medium text-[var(--pg-text)]">
                  {copy.letterSentAt}
                  <input className={INPUT_CLASS} type="date" name="letter_sent_at" max={props.currentDate} required />
                </label>
              </div>
              <label className="block text-sm font-medium text-[var(--pg-text)]">
                {copy.eventDescription}
                <textarea className={TEXTAREA_CLASS} name="description" minLength={10} maxLength={3000} required placeholder={copy.eventDescriptionPlaceholder} />
              </label>
              <label className="block text-sm font-medium text-[var(--pg-text)]">
                {copy.workImpact}
                <textarea className={TEXTAREA_CLASS} name="work_impact" minLength={10} maxLength={3000} required placeholder={copy.workImpactPlaceholder} />
              </label>
              <label className="block text-sm font-medium text-[var(--pg-text)]">
                {copy.letterRecipient}
                <input className={INPUT_CLASS} type="text" name="letter_recipient" minLength={2} maxLength={160} required placeholder={copy.letterRecipientPlaceholder} />
              </label>
              <label className="block text-sm font-medium text-[var(--pg-text)]">
                {copy.letterReference}
                <input className={INPUT_CLASS} type="text" name="letter_reference" maxLength={120} />
              </label>
              <label className="block text-sm font-medium text-[var(--pg-text)]">
                {copy.letterSummary}
                <textarea className={TEXTAREA_CLASS} name="letter_summary" maxLength={3000} placeholder={copy.letterSummaryPlaceholder} />
              </label>
              <Feedback state={forceState} copy={copy} />
              <button className={SECONDARY_BUTTON_CLASS} type="submit" disabled={forcePending}>
                {forcePending ? "…" : copy.saveForce}
              </button>
            </form>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3">
          <h3 className="font-semibold text-[var(--pg-text)]">{copy.delayHistoryTitle}</h3>
          {props.delays.length === 0 ? <p className="text-sm text-[var(--pg-text-muted)]">{copy.noDelays}</p> : (
            <ol className="space-y-3">
              {props.delays.map((event) => (
                <li key={event.id} className="rounded-md border border-[var(--pg-border)] p-3">
                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <p><span className="text-[var(--pg-text-muted)]">{copy.previousDate}: </span><strong>{formatDate(event.previous_expected_start_date, locale)}</strong></p>
                    <p><span className="text-[var(--pg-text-muted)]">{copy.newDate}: </span><strong>{formatDate(event.new_expected_start_date, locale)}</strong></p>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--pg-text-muted)]">{event.reason}</p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="space-y-3">
          <h3 className="font-semibold text-[var(--pg-text)]">{copy.forceHistoryTitle}</h3>
          {props.forceMajeureEvents.length === 0 ? <p className="text-sm text-[var(--pg-text-muted)]">{copy.noForceEvents}</p> : (
            <ol className="space-y-3">
              {props.forceMajeureEvents.map((event) => (
                <li key={event.id} className="space-y-2 rounded-md border border-[var(--pg-border)] p-3">
                  <p className="text-sm font-semibold text-[var(--pg-text)]">{formatDate(event.event_date, locale)}</p>
                  <p className="whitespace-pre-wrap text-sm text-[var(--pg-text)]">{event.description}</p>
                  <p className="whitespace-pre-wrap text-sm text-[var(--pg-text-muted)]">{event.work_impact}</p>
                  <div className="border-t border-[var(--pg-border)] pt-2 text-xs text-[var(--pg-text-muted)]">
                    <p>{copy.letterInfo} {formatDate(event.letter_sent_at, locale)}</p>
                    <p>{copy.recipient}: {event.letter_recipient}</p>
                    {event.letter_reference ? <p>{copy.reference}: {event.letter_reference}</p> : null}
                    {event.letter_summary ? <p className="mt-1 whitespace-pre-wrap">{event.letter_summary}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </section>
  );
}
