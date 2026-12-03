import { describe, expect, it } from "vitest";
import { dashboardCompanyColumns } from "./company-columns";

describe("dashboardCompanyColumns", () => {
  it("never requests activity_codes while the activities flag is off", () => {
    expect(dashboardCompanyColumns(false)).toBe("id, legal_name, trade_name, default_currency");
    expect(dashboardCompanyColumns(false)).not.toContain("activity_codes");
  });

  it("requests activity_codes once the activities flag is on", () => {
    expect(dashboardCompanyColumns(true)).toBe(
      "id, legal_name, trade_name, default_currency, activity_codes",
    );
  });
});
