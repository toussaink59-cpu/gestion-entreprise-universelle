"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { assertProjectsEnabled } from "./guard";

export type ProjectActionError =
  | "invalidContext"
  | "invalidFields"
  | "sessionRequired"
  | "accessDenied"
  | "permissionDenied"
  | "invalidActivity"
  | "saveFailed";

export type ProjectActionState = { error: ProjectActionError | null };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CREATE_ROLES = new Set(["owner", "company_admin", "operations"]);
const PROJECT_TYPES = new Set(["project", "construction"]);
const PRIORITIES = new Set(["low", "normal", "high", "urgent"]);

function readString(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  return typeof value === "string" ? value : null;
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value + "T00:00:00.000Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export async function createProject(
  _previousState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const nameRaw = readString(formData, "name");
  const descriptionRaw = readString(formData, "description");
  const projectType = readString(formData, "project_type");
  const priority = readString(formData, "priority");
  const startDateRaw = readString(formData, "start_date");
  const dueDateRaw = readString(formData, "due_date");

  if (!companyId || !UUID_PATTERN.test(companyId)) return { error: "invalidContext" };
  if (nameRaw === null || descriptionRaw === null || projectType === null || priority === null || startDateRaw === null || dueDateRaw === null) {
    return { error: "invalidFields" };
  }

  const name = nameRaw.trim();
  const description = descriptionRaw.trim();
  const startDate = startDateRaw || null;
  const dueDate = dueDateRaw || null;
  if (name.length < 2 || name.length > 160 || description.length > 5000) return { error: "invalidFields" };
  if (!PROJECT_TYPES.has(projectType) || !PRIORITIES.has(priority)) return { error: "invalidFields" };
  if ((startDate && !validDate(startDate)) || (dueDate && !validDate(dueDate))) return { error: "invalidFields" };
  if (startDate && dueDate && dueDate < startDate) return { error: "invalidFields" };

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return { error: "sessionRequired" };

  const { data: membership, error: membershipError } = await supabase
    .from("company_memberships")
    .select("company_id, role_code")
    .eq("company_id", companyId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();
  if (membershipError || !membership) return { error: "accessDenied" };
  if (!CREATE_ROLES.has(String(membership.role_code))) return { error: "permissionDenied" };

  const { data: company, error: companyError } = await supabase
    .from("companies")
    .select("status, activity_codes")
    .eq("id", companyId)
    .maybeSingle();
  if (companyError || !company || company.status !== "active") return { error: "accessDenied" };

  const activities = Array.isArray(company.activity_codes) ? company.activity_codes : [];
  const activityAllowed = projectType === "project"
    ? activities.includes("projects")
    : activities.includes("btp");
  if (!activityAllowed) return { error: "invalidActivity" };

  const { data: created, error: saveError } = await supabase
    .from("projects")
    .insert({
      company_id: companyId,
      name,
      description: description || null,
      project_type: projectType,
      priority,
      start_date: startDate,
      due_date: dueDate,
      status: "planned",
      manager_user_id: user.id,
    })
    .select("id")
    .single();

  if (saveError || !created) {
    if (saveError) console.error("Project creation failed:", { code: saveError.code });
    if (saveError?.code === "42501") return { error: "permissionDenied" };
    if (saveError?.code === "23514") return { error: "invalidActivity" };
    return { error: "saveFailed" };
  }

  revalidatePath("/dashboard/projets");
  redirect("/dashboard/projets?company=" + encodeURIComponent(companyId) + "&success=created");
}