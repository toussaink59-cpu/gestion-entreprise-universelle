"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertProjectsEnabled } from "./guard";

export type MarketLifecycleError =
  | "invalidContext"
  | "invalidFields"
  | "sessionRequired"
  | "accessDenied"
  | "permissionDenied"
  | "projectUnavailable"
  | "notificationRequired"
  | "notificationAlreadyRecorded"
  | "startNotDue"
  | "alreadyStarted"
  | "saveFailed";

export type MarketLifecycleActionState = {
  error: MarketLifecycleError | null;
  success: boolean;
};

type DatabaseError = { code?: string; message?: string };
type LooseQuery<T> = {
  eq(column: string, value: string): LooseQuery<T>;
  is(column: string, value: null): LooseQuery<T>;
  select(columns: string): LooseQuery<T>;
  maybeSingle(): Promise<{ data: T | null; error: DatabaseError | null }>;
};
type LooseTable = {
  select(columns: string): LooseQuery<unknown>;
  update(values: Record<string, unknown>): LooseQuery<{ id: string }>;
  insert(values: Record<string, unknown>): Promise<{ error: DatabaseError | null }>;
};
type LooseDatabase = {
  from(table: string): LooseTable;
};

type LifecycleProject = {
  id: string;
  company_id: string;
  project_type: string;
  contract_issued_at: string | null;
  notification_received_at: string | null;
  start_date: string | null;
  due_date: string | null;
  expected_start_date: string | null;
  actual_start_date: string | null;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const WRITE_ROLES = new Set(["owner", "company_admin", "operations"]);

function readString(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : null;
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value + "T00:00:00.000Z");
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

function currentDate(): string {
  return new Date().toISOString().slice(0, 10);
}

async function getWritableConstructionProject(companyId: string, projectId: string) {
  if (!UUID_PATTERN.test(companyId) || !UUID_PATTERN.test(projectId)) {
    return { error: "invalidContext" as const };
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return { error: "sessionRequired" as const };

  const { data: membership, error: membershipError } = await supabase
    .from("company_memberships")
    .select("role_code")
    .eq("company_id", companyId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  if (membershipError || !membership) return { error: "accessDenied" as const };
  if (!WRITE_ROLES.has(String(membership.role_code))) return { error: "permissionDenied" as const };

  const database = supabase as unknown as LooseDatabase;
  const { data: projectData, error: projectError } = await database
    .from("projects")
    .select("id, company_id, project_type, contract_issued_at, notification_received_at, start_date, due_date, expected_start_date, actual_start_date")
    .eq("id", projectId)
    .eq("company_id", companyId)
    .maybeSingle();

  if (projectError || !projectData) return { error: "projectUnavailable" as const };
  const project = projectData as unknown as LifecycleProject;
  if (project.project_type !== "construction") return { error: "projectUnavailable" as const };

  return { error: null, supabase, database, user, project };
}

function finish(projectId: string) {
  revalidatePath("/dashboard/projets");
  revalidatePath(`/dashboard/projets/${projectId}`);
}

export async function saveProjectContractDetails(
  _previousState: MarketLifecycleActionState,
  formData: FormData,
): Promise<MarketLifecycleActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const projectId = readString(formData, "project_id");
  const contractIssuedAt = readString(formData, "contract_issued_at");
  const notificationReceivedAt = readString(formData, "notification_received_at") ?? "";
  const startDate = readString(formData, "start_date") ?? "";
  const dueDate = readString(formData, "due_date") ?? "";

  if (!companyId || !projectId || !contractIssuedAt || !validDate(contractIssuedAt) || contractIssuedAt > currentDate()) {
    return { error: "invalidFields", success: false };
  }

  const context = await getWritableConstructionProject(companyId, projectId);
  if (context.error) return { error: context.error, success: false };

  if (context.project.notification_received_at) {
    if (
      contractIssuedAt !== context.project.contract_issued_at ||
      (notificationReceivedAt && notificationReceivedAt !== context.project.notification_received_at) ||
      (startDate && startDate !== (context.project.start_date ?? "")) ||
      (dueDate && dueDate !== (context.project.due_date ?? ""))
    ) {
      return { error: "notificationAlreadyRecorded", success: false };
    }
  }

  if (context.project.notification_received_at && contractIssuedAt > context.project.notification_received_at) {
    return { error: "invalidFields", success: false };
  }

  const values: Record<string, string | null> = {
    contract_issued_at: contractIssuedAt,
    updated_by: context.user.id,
  };

  if (!context.project.notification_received_at) {
    const hasAnyNotificationValue = Boolean(notificationReceivedAt || startDate || dueDate);
    if (hasAnyNotificationValue) {
      if (
        !notificationReceivedAt || !startDate || !dueDate ||
        !validDate(notificationReceivedAt) || !validDate(startDate) || !validDate(dueDate) ||
        notificationReceivedAt > currentDate() || dueDate < startDate || notificationReceivedAt < contractIssuedAt
      ) {
        return { error: "invalidFields", success: false };
      }
      values.notification_received_at = notificationReceivedAt;
      values.start_date = startDate;
      values.due_date = dueDate;
      values.expected_start_date = startDate;
    }
  }

  const { data: updated, error } = await context.database
    .from("projects")
    .update(values)
    .eq("id", projectId)
    .eq("company_id", companyId)
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    if (error) console.error("BTP contract details save failed:", { code: error.code });
    return { error: error?.code === "42501" ? "permissionDenied" : "saveFailed", success: false };
  }

  finish(projectId);
  return { error: null, success: true };
}

export async function recordProjectStartPostponement(
  _previousState: MarketLifecycleActionState,
  formData: FormData,
): Promise<MarketLifecycleActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const projectId = readString(formData, "project_id");
  const newExpectedStartDate = readString(formData, "new_expected_start_date");
  const reason = readString(formData, "reason");

  if (
    !companyId || !projectId || !newExpectedStartDate || !validDate(newExpectedStartDate) ||
    newExpectedStartDate <= currentDate() ||
    !reason || reason.length < 10 || reason.length > 2000
  ) {
    return { error: "invalidFields", success: false };
  }

  const context = await getWritableConstructionProject(companyId, projectId);
  if (context.error) return { error: context.error, success: false };
  if (!context.project.notification_received_at) return { error: "notificationRequired", success: false };
  if (context.project.actual_start_date) return { error: "alreadyStarted", success: false };

  const currentExpectedStartDate = context.project.expected_start_date ?? context.project.start_date;
  if (!currentExpectedStartDate || newExpectedStartDate <= currentExpectedStartDate) {
    return { error: "invalidFields", success: false };
  }

  const previousExpectedStartDate = context.project.expected_start_date ?? context.project.start_date;
  if (!previousExpectedStartDate) return { error: "invalidFields", success: false };

  // The database BEFORE/AFTER triggers validate, lock, append the history row,
  // and update projects.expected_start_date in the same transaction.
  const { error } = await context.database.from("project_start_delay_events").insert({
    company_id: companyId,
    project_id: projectId,
    previous_expected_start_date: previousExpectedStartDate,
    new_expected_start_date: newExpectedStartDate,
    reason,
    created_by: context.user.id,
  });

  if (error) {
    console.error("BTP start postponement save failed:", { code: error.code });
    return { error: error.code === "42501" ? "permissionDenied" : "saveFailed", success: false };
  }

  finish(projectId);
  return { error: null, success: true };
}

export async function confirmProjectActualStart(
  _previousState: MarketLifecycleActionState,
  formData: FormData,
): Promise<MarketLifecycleActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const projectId = readString(formData, "project_id");
  const actualStartDate = readString(formData, "actual_start_date");

  if (!companyId || !projectId || !actualStartDate || !validDate(actualStartDate)) {
    return { error: "invalidFields", success: false };
  }

  const context = await getWritableConstructionProject(companyId, projectId);
  if (context.error) return { error: context.error, success: false };
  if (!context.project.notification_received_at) return { error: "notificationRequired", success: false };
  if (context.project.actual_start_date) return { error: "alreadyStarted", success: false };

  const currentExpectedStartDate = context.project.expected_start_date ?? context.project.start_date;
  const today = currentDate();
  if (!currentExpectedStartDate || today < currentExpectedStartDate) {
    return { error: "startNotDue", success: false };
  }
  if (actualStartDate > today || actualStartDate < currentExpectedStartDate) return { error: "invalidFields", success: false };

  const { data: updated, error } = await context.database
    .from("projects")
    .update({
      actual_start_date: actualStartDate,
      actual_start_confirmed_at: new Date().toISOString(),
      actual_start_confirmed_by: context.user.id,
      status: "active",
      updated_by: context.user.id,
    })
    .eq("id", projectId)
    .eq("company_id", companyId)
    .is("actual_start_date", null)
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    if (error) console.error("BTP actual start confirmation failed:", { code: error.code });
    return { error: error?.code === "42501" ? "permissionDenied" : "saveFailed", success: false };
  }

  finish(projectId);
  return { error: null, success: true };
}

export async function recordProjectForceMajeure(
  _previousState: MarketLifecycleActionState,
  formData: FormData,
): Promise<MarketLifecycleActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const projectId = readString(formData, "project_id");
  const eventDate = readString(formData, "event_date");
  const description = readString(formData, "description");
  const workImpact = readString(formData, "work_impact");
  const letterSentAt = readString(formData, "letter_sent_at");
  const letterRecipient = readString(formData, "letter_recipient");
  const letterReference = readString(formData, "letter_reference") ?? "";
  const letterSummary = readString(formData, "letter_summary") ?? "";

  if (
    !companyId || !projectId || !eventDate || !validDate(eventDate) ||
    !description || description.length < 10 || description.length > 3000 ||
    !workImpact || workImpact.length < 10 || workImpact.length > 3000 ||
    !letterSentAt || !validDate(letterSentAt) || letterSentAt < eventDate ||
    eventDate > currentDate() || letterSentAt > currentDate() ||
    !letterRecipient || letterRecipient.length < 2 || letterRecipient.length > 160 ||
    letterReference.length > 120 || letterSummary.length > 3000
  ) {
    return { error: "invalidFields", success: false };
  }

  const context = await getWritableConstructionProject(companyId, projectId);
  if (context.error) return { error: context.error, success: false };
  if (!context.project.notification_received_at) return { error: "notificationRequired", success: false };
  if (eventDate < context.project.notification_received_at) return { error: "invalidFields", success: false };
  if (context.project.actual_start_date) return { error: "alreadyStarted", success: false };

  const { error } = await context.database
    .from("project_force_majeure_events")
    .insert({
      company_id: companyId,
      project_id: projectId,
      event_date: eventDate,
      description,
      work_impact: workImpact,
      letter_sent_at: letterSentAt,
      letter_recipient: letterRecipient,
      letter_reference: letterReference || null,
      letter_summary: letterSummary || null,
      created_by: context.user.id,
    });

  if (error) {
    console.error("BTP force majeure record failed:", { code: error.code });
    return { error: error.code === "42501" ? "permissionDenied" : "saveFailed", success: false };
  }

  finish(projectId);
  return { error: null, success: true };
}
