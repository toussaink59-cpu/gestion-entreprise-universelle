import { afterEach, describe, expect, it, vi } from "vitest";

const notFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({ notFound }));

describe("assertProjectsEnabled", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    notFound.mockClear();
  });

  it("blocks access while the module is disabled", async () => {
    vi.stubEnv("POLYGEST_PROJECTS_ENABLED", "");
    const { assertProjectsEnabled } = await import("./guard");
    expect(() => assertProjectsEnabled()).toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalledOnce();
  });

  it("lets requests through when the module is enabled", async () => {
    vi.stubEnv("POLYGEST_PROJECTS_ENABLED", "true");
    const { assertProjectsEnabled } = await import("./guard");
    expect(() => assertProjectsEnabled()).not.toThrow();
    expect(notFound).not.toHaveBeenCalled();
  });
});
