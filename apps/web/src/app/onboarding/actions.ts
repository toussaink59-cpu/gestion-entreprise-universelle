
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  isValidCompanyName,
  readStringField,
} from "@/lib/security/form-validation";
import {
  localeFrom,
  localePath,
  postAuthDestination,
  type Locale,
} from "@/i18n/locale";
import { isCompanyActivitiesEnabled } from "@/lib/features";

const ALLOWED_ACTIVITY_CODES = [
  "btp",
  "commerce",
  "projects",
] as const;

type ActivityCode = (typeof ALLOWED_ACTIVITY_CODES)[number];
type ReturnPath = "/onboarding" | "/dashboard/entreprises/nouvelle";

function validLength(value: string): boolean {
  const length = Array.from(value).length;
  return length >= 2 && length <= 200;
}

function readActivityCodes(formData: FormData): ActivityCode[] | null {
  const entries = formData.getAll("activity_codes");

  if (entries.length < 1 || entries.length > 3) {
    return null;
  }

  const codes: ActivityCode[] = [];

  for (const entry of entries) {
    if (
      typeof entry !== "string" ||
      !(ALLOWED_ACTIVITY_CODES as readonly string[]).includes(entry)
    ) {
      return null;
    }

    codes.push(entry as ActivityCode);
  }

  if (new Set(codes).size !== codes.length) {
    return null;
  }

  return codes;
}

async function create(formData: FormData, path: ReturnPath) {
  const locale: Locale = localeFrom(
    readStringField(formData, "locale"),
  );

  const destination =
    path === "/onboarding" ? localePath(locale, path) : path;

  const legal = (readStringField(formData, "legal_name") ?? "").trim();

  if (!legal) redirect(destination + "?error=missing-name");

  const tradeField = readStringField(formData, "trade_name");

  if (tradeField === null && formData.has("trade_name")) {
    redirect(destination + "?error=invalid-trade-name");
  }

  const trade = (tradeField ?? "").trim();

  if (!validLength(legal) || !isValidCompanyName(legal)) {
    redirect(destination + "?error=invalid-name");
  }

  if (trade && (!validLength(trade) || !isValidCompanyName(trade))) {
    redirect(destination + "?error=invalid-trade-name");
  }

  // Activities need migration 20261127110954_company_activity_codes. While the
  // flag is off, the form does not ask for them and any submitted value is
  // ignored, so a choice that is not saved is never presented as saved.
  const activitiesEnabled = isCompanyActivitiesEnabled();
  const activityCodes = activitiesEnabled ? readActivityCodes(formData) : [];

  if (!activityCodes) {
    redirect(destination + "?error=invalid-activities");
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect(localePath(locale, "/login"));
  }

  const companyArguments = {
    p_legal_name: legal,
    p_trade_name: trade || null,
    p_country_code: "BF",
    p_currency: "XOF",
    p_timezone: "Africa/Ouagadougou",
  };

  const { error } = activitiesEnabled
    ? await supabase.rpc("create_company_with_activities", {
        ...companyArguments,
        p_activity_codes: activityCodes,
      })
    : await supabase.rpc("create_company", companyArguments);

  if (error) {
    console.error(
      activitiesEnabled
        ? "create_company_with_activities failed:"
        : "create_company failed:",
      error.code,
    );

    if (error.code === "22023") {
      redirect(destination + "?error=invalid-company-data");
    }

    redirect(destination + "?error=creation-failed");
  }

  redirect(
    path === "/onboarding"
      ? postAuthDestination(locale, "/dashboard")
      : "/dashboard",
  );
}

export async function createCompany(formData: FormData) {
  await create(formData, "/onboarding");
}

export async function createAdditionalCompany(formData: FormData) {
  await create(formData, "/dashboard/entreprises/nouvelle");
}
