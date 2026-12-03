"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertProjectsEnabled } from "./guard";

export type ProjectTaskEffortActionError =
  | "invalidFields"
  | "sessionRequired"
  | "accessDenied"
  | "permissionDenied"
  | "saveFailed";

export type ProjectTaskEffortActionState = {
  error: ProjectTaskEffortActionError | null;
  success: boolean;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MANAGE_ROLES = new Set(["owner", "company_admin", "operations"]);

function readString(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  return typeof value === "string" ? value : null;
}

export async function updateProjectTaskEffort(
  _previousState: ProjectTaskEffortActionState,
  formData: FormData,
): Promise<ProjectTaskEffortActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const projectId = readString(formData, "project_id");
  const taskId = readString(formData, "task_id");
  const effortRaw = readString(formData, "planned_effort");
  const unitRaw = readString(formData, "planned_effort_unit");

  if (!companyId || !UUID_PATTERN.test(companyId) || !projectId || !UUID_PATTERN.test(projectId) || !taskId || !UUID_PATTERN.test(taskId)) {
    return { error: "invalidFields", success: false };
  }
  if (effortRaw === null || unitRaw === null) return { error: "invalidFields", success: false };
  const effortText = effortRaw.trim().replace(",", ".");
  if (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(effortText)) return { error: "invalidFields", success: false };
  const effort = Number(effortText);
  const unit = unitRaw.trim();
  if (!Number.isFinite(effort) || effort <= 0 || effort > 9999999999.99 || (unit !== "hour" && unit !== "day")) {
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
  if (!MANAGE_ROLES.has(String(membership.role_code))) return { error: "permissionDenied", success: false };

  const { data: updated, error: updateError } = await supabase
    .from("project_tasks")
    .update({ planned_effort: effort, planned_effort_unit: unit } as never)
    .eq("id", taskId)
    .eq("company_id", companyId)
    .eq("project_id", projectId)
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error("Project task effort update failed:", { code: updateError.code });
    if (updateError.code === "42501") return { error: "permissionDenied", success: false };
    if (updateError.code === "23514" || updateError.code === "22023" || updateError.code === "22P02") return { error: "invalidFields", success: false };
    return { error: "saveFailed", success: false };
  }
  if (!updated) return { error: "accessDenied", success: false };

  revalidatePath("/dashboard/projets");
  revalidatePath("/dashboard/projets/" + projectId);
  return { error: null, success: true };
}
