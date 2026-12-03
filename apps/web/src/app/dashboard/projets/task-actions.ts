"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertProjectsEnabled } from "./guard";

export type ProjectTaskActionError =
  | "invalidFields"
  | "sessionRequired"
  | "accessDenied"
  | "permissionDenied"
  | "invalidAssignee"
  | "saveFailed";

export type ProjectTaskActionState = {
  error: ProjectTaskActionError | null;
  success: boolean;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CREATE_ROLES = new Set(["owner", "company_admin", "operations"]);
const ASSIGN_ROLES = new Set(["owner", "company_admin"]);
const UPDATE_ROLES = new Set(["owner", "company_admin", "operations", "employee"]);
const PRIORITIES = new Set(["low", "normal", "high", "urgent"]);
const TASK_STATUSES = new Set(["todo", "in_progress", "blocked", "done"]);

function readString(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  return typeof value === "string" ? value : null;
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value + "T00:00:00.000Z");
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}


export async function createProjectTask(
  _previousState: ProjectTaskActionState,
  formData: FormData,
): Promise<ProjectTaskActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const projectId = readString(formData, "project_id");
  const titleRaw = readString(formData, "title");
  const descriptionRaw = readString(formData, "description");
  const priority = readString(formData, "priority");
  const dueDateRaw = readString(formData, "due_date");
  const assignedToRaw = readString(formData, "assigned_to");
  const plannedEffortRaw = readString(formData, "planned_effort");
  const plannedEffortUnitRaw = readString(formData, "planned_effort_unit");

  if (!companyId || !UUID_PATTERN.test(companyId) || !projectId || !UUID_PATTERN.test(projectId)) {
    return { error: "invalidFields", success: false };
  }
  if (titleRaw === null || descriptionRaw === null || priority === null || dueDateRaw === null || assignedToRaw === null || plannedEffortRaw === null || plannedEffortUnitRaw === null) {
    return { error: "invalidFields", success: false };
  }

  const title = titleRaw.trim();
  const description = descriptionRaw.trim();
  const dueDate = dueDateRaw || null;
  if (title.length < 2 || title.length > 200 || description.length > 5000 || !PRIORITIES.has(priority)) {
    return { error: "invalidFields", success: false };
  }
  if (dueDate && !validDate(dueDate)) return { error: "invalidFields", success: false };

  const plannedEffortText = plannedEffortRaw.trim().replace(",", ".");
  if (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(plannedEffortText)) {
    return { error: "invalidFields", success: false };
  }
  const plannedEffort = Number(plannedEffortText);
  const plannedEffortUnit = plannedEffortUnitRaw.trim();
  if (!Number.isFinite(plannedEffort) || plannedEffort <= 0 || plannedEffort > 9999999999.99 || (plannedEffortUnit !== "hour" && plannedEffortUnit !== "day")) {
    return { error: "invalidFields", success: false };
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return { error: "sessionRequired", success: false };

  const { data: membership, error: membershipError } = await supabase
    .from("company_memberships")
    .select("company_id, role_code")
    .eq("company_id", companyId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();
  if (membershipError || !membership) return { error: "accessDenied", success: false };
  if (!CREATE_ROLES.has(String(membership.role_code))) return { error: "permissionDenied", success: false };

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("company_id", companyId)
    .maybeSingle();
  if (projectError || !project) return { error: "accessDenied", success: false };

  const assignedTo = assignedToRaw.trim() || user.id;
  if (!UUID_PATTERN.test(assignedTo)) return { error: "invalidFields", success: false };

  if (assignedTo !== user.id) {
    if (!ASSIGN_ROLES.has(String(membership.role_code))) {
      return { error: "permissionDenied", success: false };
    }

    const { data: targetMembership, error: targetMembershipError } = await supabase
      .from("company_memberships")
      .select("user_id")
      .eq("company_id", companyId)
      .eq("user_id", assignedTo)
      .eq("status", "active")
      .maybeSingle();
    if (targetMembershipError || !targetMembership) {
      return { error: "invalidAssignee", success: false };
    }

    const { data: targetUser, error: targetUserError } = await supabase
      .from("users")
      .select("id")
      .eq("id", assignedTo)
      .eq("status", "active")
      .maybeSingle();
    if (targetUserError || !targetUser) {
      return { error: "invalidAssignee", success: false };
    }
  }

  const { error: insertError } = await supabase.from("project_tasks").insert({
    company_id: companyId,
    project_id: projectId,
    title,
    description: description || null,
    priority,
    due_date: dueDate,
    assigned_to: assignedTo,
    planned_effort: plannedEffort,
    planned_effort_unit: plannedEffortUnit,
    status: "todo",
    progress_percent: 0,
  } as never);

  if (insertError) {
    console.error("Project task creation failed:", { code: insertError.code });
    if (insertError.code === "42501") return { error: "permissionDenied", success: false };
    if (insertError.code === "23514" || insertError.code === "22023") return { error: "invalidFields", success: false };
    return { error: "saveFailed", success: false };
  }

  revalidatePath("/dashboard/projets");
  revalidatePath("/dashboard/projets/" + projectId);
  return { error: null, success: true };
}

export async function updateProjectTaskProgress(
  _previousState: ProjectTaskActionState,
  formData: FormData,
): Promise<ProjectTaskActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const projectId = readString(formData, "project_id");
  const taskId = readString(formData, "task_id");
  const status = readString(formData, "status");
  const progressRaw = readString(formData, "progress_percent");

  if (!companyId || !UUID_PATTERN.test(companyId) || !projectId || !UUID_PATTERN.test(projectId) || !taskId || !UUID_PATTERN.test(taskId)) {
    return { error: "invalidFields", success: false };
  }
  if (status === null || progressRaw === null || !TASK_STATUSES.has(status) || !/^\d{1,3}$/.test(progressRaw)) {
    return { error: "invalidFields", success: false };
  }
  const progress = Number(progressRaw);
  if (!Number.isInteger(progress) || progress < 0 || progress > 100 || (status === "done" && progress !== 100)) {
    return { error: "invalidFields", success: false };
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return { error: "sessionRequired", success: false };

  const { data: membership, error: membershipError } = await supabase
    .from("company_memberships")
    .select("company_id, role_code")
    .eq("company_id", companyId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();
  if (membershipError || !membership) return { error: "accessDenied", success: false };
  if (!UPDATE_ROLES.has(String(membership.role_code))) return { error: "permissionDenied", success: false };

  const { data: updated, error: updateError } = await supabase
    .from("project_tasks")
    .update({ status, progress_percent: progress })
    .eq("id", taskId)
    .eq("company_id", companyId)
    .eq("project_id", projectId)
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error("Project task progress update failed:", { code: updateError.code });
    if (updateError.code === "42501") return { error: "permissionDenied", success: false };
    if (updateError.code === "23514" || updateError.code === "22023") return { error: "invalidFields", success: false };
    return { error: "saveFailed", success: false };
  }
  if (!updated) return { error: "permissionDenied", success: false };

  revalidatePath("/dashboard/projets");
  revalidatePath("/dashboard/projets/" + projectId);
  return { error: null, success: true };
}
