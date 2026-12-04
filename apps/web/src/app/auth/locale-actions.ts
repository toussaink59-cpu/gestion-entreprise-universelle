
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLocale, localeSwitcherPath } from "@/i18n/locale";
import type { Locale } from "@/i18n/locale";
import { readStringField } from "@/lib/security/form-validation";

const switchableRoutes = new Set([
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/onboarding",
  "/workspace-language-notice",
  "/dashboard",
]);

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setLocalePreference(formData: FormData): Promise<void> {
  const requestedLocale = readStringField(formData, "locale");
  const requestedRoute = readStringField(formData, "route");
  const requestedCompanyId = readStringField(formData, "company");
  const companyId = requestedCompanyId?.trim() ?? "";

  if (
    !isLocale(requestedLocale) ||
    !requestedRoute ||
    !switchableRoutes.has(requestedRoute) ||
    (companyId &&
      (requestedRoute !== "/dashboard" || !UUID_PATTERN.test(companyId)))
  ) {
    redirect("/login?error=invalid-locale-selection");
  }

  const locale: Locale = requestedLocale;
  const cookieStore = await cookies();

  cookieStore.set("polygest-locale", locale, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (user && !authError) {
    const { error } = await supabase
      .from("users")
      .update({ preferred_locale: locale })
      .eq("id", user.id);

    if (error) {
      console.error("Locale preference update failed:", {
        code: error.code,
      });
    }
  }

  const destination = localeSwitcherPath(locale, requestedRoute);
  const companyQuery = companyId
    ? `?company=${encodeURIComponent(companyId)}`
    : "";

  redirect(destination + companyQuery);
}
