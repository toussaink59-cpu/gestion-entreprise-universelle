"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertProjectsEnabled } from "./guard";

export type ProjectBudgetActionError =
  | "invalidFields"
  | "sessionRequired"
  | "accessDenied"
  | "permissionDenied"
  | "saveFailed";

export type ProjectBudgetActionState = {
  error: ProjectBudgetActionError | null;
  success: boolean;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MANAGE_ROLES = new Set(["owner", "company_admin", "finance"]);
const AMOUNT_PATTERN = /^(?:0|[1-9]\d{0,11})(?:[.,]\d{1,2})?$/;

function readString(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  return typeof value === "string" ? value : null;
}

export async function saveProjectBudget(
  _previousState: ProjectBudgetActionState,
  formData: FormData,
): Promise<ProjectBudgetActionState> {
  assertProjectsEnabled();
  const companyId = readString(formData, "company_id");
  const projectId = readString(formData, "project_id");
  const amountRaw = readString(formData, "budget_amount");
  const notesRaw = readString(formData, "notes");

  if (!companyId || !UUID_PATTERN.test(companyId) || !projectId || !UUID_PATTERN.test(projectId)) {
    return { error: "invalidFields", success: false };
  }
  if (amountRaw === null || notesRaw === null) return { error: "invalidFields", success: false };

  const amountText = amountRaw.trim();
  const notes = notesRaw.trim();
  if (!AMOUNT_PATTERN.test(amountText) || notes.length > 2000) {
    return { error: "invalidFields", success: false };
  }
  const amount = amountText.replace(",", ".");
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0 || numericAmount > 999999999999.99) {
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

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("company_id", companyId)
    .maybeSingle();
  if (projectError || !project) return { error: "accessDenied", success: false };

  const { data: company, error: companyError } = await supabase
    .from("companies")
    .select("default_currency")
    .eq("id", companyId)
    .maybeSingle();
  const currencyCode = String(company?.default_currency ?? "").trim().toUpperCase();
  if (companyError || !/^[A-Z]{3}$/.test(currencyCode)) {
    return { error: "saveFailed", success: false };
  }

  const values = {
    company_id: companyId,
    project_id: projectId,
    budget_amount: amount,
    currency_code: currencyCode,
    notes: notes || null,
  };

  const { data: existing, error: lookupError } = await supabase
    .from("project_budgets")
    .select("project_id")
    .eq("company_id", companyId)
    .eq("project_id", projectId)
    .maybeSingle();
  if (lookupError) {
    console.error("Project budget lookup failed:", { code: lookupError.code });
    return { error: "saveFailed", success: false };
  }

  const result = existing
    ? await supabase.from("project_budgets").update({ budget_amount: amount, currency_code: currencyCode, notes: notes || null }).eq("company_id", companyId).eq("project_id", projectId)
    : await supabase.from("project_budgets").insert(values);

  if (result.error) {
    console.error("Project budget save failed:", { code: result.error.code });
    if (result.error.code === "42501") return { error: "permissionDenied", success: false };
    if (result.error.code === "23514" || result.error.code === "22023" || result.error.code === "22P02") {
      return { error: "invalidFields", success: false };
    }
    return { error: "saveFailed", success: false };
  }

  revalidatePath("/dashboard/projets");
  revalidatePath("/dashboard/projets/" + projectId);
  return { error: null, success: true };
}
