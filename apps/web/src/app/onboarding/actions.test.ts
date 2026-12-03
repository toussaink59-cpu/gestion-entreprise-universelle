import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { createClientMock, redirectMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  redirectMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/lib/supabase/server", () => ({ createClient: createClientMock }));

import { createAdditionalCompany, createCompany } from "./actions";

const COMPANY_ARGUMENTS = {
  p_legal_name: "Entreprise Test",
  p_trade_name: null,
  p_country_code: "BF",
  p_currency: "XOF",
  p_timezone: "Africa/Ouagadougou",
};

function makeForm(activities: string[] = [], locale = "fr"): FormData {
  const form = new FormData();
  form.set("locale", locale);
  form.set("legal_name", "Entreprise Test");
  for (const activity of activities) form.append("activity_codes", activity);
  return form;
}

function makeClient(options: { user?: unknown; rpcError?: { code: string } | null } = {}) {
  const rpc = vi.fn().mockResolvedValue({ error: options.rpcError ?? null });
  const getUser = vi.fn().mockResolvedValue({
    data: { user: "user" in options ? options.user : { id: "user-1" } },
    error: null,
  });
  createClientMock.mockResolvedValue({ auth: { getUser }, rpc });
  return { rpc };
}

async function redirectedTo(action: Promise<unknown>): Promise<string> {
  try {
    await action;
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("REDIRECT:")) return message.slice("REDIRECT:".length);
    throw error;
  }
  throw new Error("the action did not redirect");
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  redirectMock.mockImplementation((path: string) => {
    throw new Error("REDIRECT:" + path);
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("company creation while activities are disabled (default)", () => {
  it("calls create_company with exactly the five original arguments", async () => {
    const { rpc } = makeClient();

    expect(await redirectedTo(createCompany(makeForm()))).toBe("/dashboard");

    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith("create_company", COMPANY_ARGUMENTS);
    expect(rpc.mock.calls[0][1]).not.toHaveProperty("p_activity_codes");
  });

  it("does not require activities", async () => {
    const { rpc } = makeClient();

    const destination = await redirectedTo(createCompany(makeForm([])));

    expect(destination).not.toContain("invalid-activities");
    expect(rpc).toHaveBeenCalledWith("create_company", COMPANY_ARGUMENTS);
  });

  it("ignores any submitted activity, even an invalid one", async () => {
    const { rpc } = makeClient();

    const destination = await redirectedTo(
      createCompany(makeForm(["btp", "unknown", "btp", "commerce", "projects"])),
    );

    expect(destination).toBe("/dashboard");
    expect(rpc).toHaveBeenCalledWith("create_company", COMPANY_ARGUMENTS);
  });

  it("never calls create_company_with_activities", async () => {
    const { rpc } = makeClient();

    await redirectedTo(createAdditionalCompany(makeForm(["btp"])));

    expect(rpc.mock.calls.map((call) => call[0])).toEqual(["create_company"]);
  });

  it("maps database errors like before", async () => {
    makeClient({ rpcError: { code: "22023" } });
    expect(await redirectedTo(createCompany(makeForm()))).toBe(
      "/onboarding?error=invalid-company-data",
    );

    makeClient({ rpcError: { code: "42883" } });
    expect(await redirectedTo(createAdditionalCompany(makeForm()))).toBe(
      "/dashboard/entreprises/nouvelle?error=creation-failed",
    );
  });

  it("redirects an anonymous visitor to the login page without calling the database", async () => {
    const { rpc } = makeClient({ user: null });

    expect(await redirectedTo(createCompany(makeForm()))).toBe("/login");
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("company creation while activities are enabled", () => {
  beforeEach(() => vi.stubEnv("POLYGEST_COMPANY_ACTIVITIES_ENABLED", "true"));

  it("calls create_company_with_activities with the selected activities", async () => {
    const { rpc } = makeClient();

    expect(
      await redirectedTo(createCompany(makeForm(["btp", "commerce"]))),
    ).toBe("/dashboard");

    expect(rpc).toHaveBeenCalledWith("create_company_with_activities", {
      ...COMPANY_ARGUMENTS,
      p_activity_codes: ["btp", "commerce"],
    });
  });

  it.each([
    ["none", []],
    ["unknown value", ["unknown"]],
    ["duplicate", ["btp", "btp"]],
    ["more than three", ["btp", "commerce", "projects", "btp"]],
  ])("rejects %s without calling the database", async (_label, activities) => {
    const { rpc } = makeClient();

    expect(await redirectedTo(createCompany(makeForm(activities)))).toBe(
      "/onboarding?error=invalid-activities",
    );
    expect(rpc).not.toHaveBeenCalled();
  });

  it("keeps the English onboarding destination", async () => {
    makeClient();
    expect(await redirectedTo(createCompany(makeForm([], "en")))).toBe(
      "/en/onboarding?error=invalid-activities",
    );
  });
});
