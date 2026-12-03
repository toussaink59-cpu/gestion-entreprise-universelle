import { afterEach, describe, expect, it, vi } from "vitest";
import { isCompanyActivitiesEnabled, isInvoiceModuleEnabled } from "./features";

describe("isInvoiceModuleEnabled", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("fails closed when the environment flag is absent or false", () => {
    vi.stubEnv("POLYGEST_INVOICES_ENABLED", "false");
    expect(isInvoiceModuleEnabled()).toBe(false);
    vi.stubEnv("POLYGEST_INVOICES_ENABLED", "");
    expect(isInvoiceModuleEnabled()).toBe(false);
  });

  it("requires the explicit lowercase true value", () => {
    vi.stubEnv("POLYGEST_INVOICES_ENABLED", "TRUE");
    expect(isInvoiceModuleEnabled()).toBe(false);
    vi.stubEnv("POLYGEST_INVOICES_ENABLED", "1");
    expect(isInvoiceModuleEnabled()).toBe(false);
    vi.stubEnv("POLYGEST_INVOICES_ENABLED", "true");
    expect(isInvoiceModuleEnabled()).toBe(true);
  });
});

describe("isCompanyActivitiesEnabled", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("fails closed when the environment flag is absent or not exactly true", () => {
    vi.stubEnv("POLYGEST_COMPANY_ACTIVITIES_ENABLED", "");
    expect(isCompanyActivitiesEnabled()).toBe(false);
    vi.stubEnv("POLYGEST_COMPANY_ACTIVITIES_ENABLED", "false");
    expect(isCompanyActivitiesEnabled()).toBe(false);
    vi.stubEnv("POLYGEST_COMPANY_ACTIVITIES_ENABLED", "TRUE");
    expect(isCompanyActivitiesEnabled()).toBe(false);
    vi.stubEnv("POLYGEST_COMPANY_ACTIVITIES_ENABLED", "1");
    expect(isCompanyActivitiesEnabled()).toBe(false);
  });

  it("is enabled only by the explicit lowercase true value", () => {
    vi.stubEnv("POLYGEST_COMPANY_ACTIVITIES_ENABLED", "true");
    expect(isCompanyActivitiesEnabled()).toBe(true);
  });
});

describe("isProjectsModuleEnabled", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is disabled by default", async () => {
    vi.stubEnv("POLYGEST_PROJECTS_ENABLED", "");
    const { isProjectsModuleEnabled } = await import("./features");
    expect(isProjectsModuleEnabled()).toBe(false);
  });

  it("is enabled only for the exact value true", async () => {
    const { isProjectsModuleEnabled } = await import("./features");
    vi.stubEnv("POLYGEST_PROJECTS_ENABLED", "1");
    expect(isProjectsModuleEnabled()).toBe(false);
    vi.stubEnv("POLYGEST_PROJECTS_ENABLED", "true");
    expect(isProjectsModuleEnabled()).toBe(true);
  });
});
