import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";

export type ProjectType = "project" | "construction";

export type ProjectCompany = {
  id: string;
  legal_name: string;
  trade_name: string | null;
  default_currency: string;
  status: string;
  activity_codes: string[];
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const READ_ROLES = new Set(["owner", "company_admin", "operations", "employee", "finance", "auditor"]);
const WRITE_ROLES = new Set(["owner", "company_admin", "operations"]);
const TASK_ASSIGN_ROLES = new Set(["owner", "company_admin"]);
const BUDGET_MANAGE_ROLES = new Set(["owner", "company_admin", "finance"]);

export type ProjectWorkspace =
  | { status: "error"; message: string }
  | { status: "denied"; message: string }
  | { status: "unavailable"; message: string }
  | { status: "choose"; companies: ProjectCompany[] }
  | {
      status: "ready";
      supabase: Awaited<ReturnType<typeof createClient>>;
      user: { id: string; email?: string };
      companies: ProjectCompany[];
      company: ProjectCompany;
      roleCode: string;
      availableProjectTypes: ProjectType[];
      canRead: boolean;
      canCreate: boolean;
      canUpdate: boolean;
      canAssignTasks: boolean;
      canManageBudget: boolean;
    };

export async function getProjectWorkspace(requestedCompanyId?: string): Promise<ProjectWorkspace> {
  const t = await getTranslations("Projects.Errors");
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/login");

  const { data: memberships, error: membershipError } = await supabase
    .from("company_memberships")
    .select("company_id, role_code")
    .eq("user_id", user.id)
    .eq("status", "active");

  if (membershipError) return { status: "error", message: t("membershipAccess") };
  const membershipRows = memberships ?? [];
  if (membershipRows.length === 0) redirect("/onboarding");

  const companyIds = [...new Set(membershipRows.map((membership) => membership.company_id))];
  const { data: companyRows, error: companyError } = await supabase
    .from("companies")
    .select("id, legal_name, trade_name, default_currency, status, activity_codes")
    .in("id", companyIds)
    .order("legal_name");

  if (companyError) return { status: "error", message: t("companies") };
  const companies = (companyRows ?? [])
    .filter((company) => company.status === "active")
    .map((company) => ({
      ...company,
      activity_codes: Array.isArray(company.activity_codes)
        ? company.activity_codes.filter((code): code is string => typeof code === "string")
        : [],
    })) as ProjectCompany[];

  if (companies.length === 0) return { status: "error", message: t("noActiveCompanies") };

  if (requestedCompanyId && (!UUID_PATTERN.test(requestedCompanyId) || !companies.some((company) => company.id === requestedCompanyId))) {
    return { status: "denied", message: t("companyNotAccessible") };
  }

  const eligibleCompanies = companies.filter((company) =>
    company.activity_codes.includes("projects") || company.activity_codes.includes("btp"),
  );

  const company = requestedCompanyId
    ? companies.find((item) => item.id === requestedCompanyId)
    : eligibleCompanies.length === 1
      ? eligibleCompanies[0]
      : undefined;

  if (requestedCompanyId && company && !eligibleCompanies.some((item) => item.id === company.id)) {
    return { status: "unavailable", message: t("activityRequired") };
  }
  if (!company) {
    if (eligibleCompanies.length === 0) return { status: "unavailable", message: t("activityRequired") };
    return { status: "choose", companies: eligibleCompanies };
  }

  const membership = membershipRows.find((item) => item.company_id === company.id);
  if (!membership) return { status: "denied", message: t("companyNotAccessible") };
  const roleCode = String(membership.role_code);
  const availableProjectTypes: ProjectType[] = [
    ...(company.activity_codes.includes("projects") ? ["project" as const] : []),
    ...(company.activity_codes.includes("btp") ? ["construction" as const] : []),
  ];

  return {
    status: "ready",
    supabase,
    user: { id: user.id, email: user.email ?? undefined },
    companies,
    company,
    roleCode,
    availableProjectTypes,
    canRead: READ_ROLES.has(roleCode),
    canCreate: WRITE_ROLES.has(roleCode),
    canUpdate: WRITE_ROLES.has(roleCode),
    canAssignTasks: TASK_ASSIGN_ROLES.has(roleCode),
    canManageBudget: BUDGET_MANAGE_ROLES.has(roleCode),
  };
}