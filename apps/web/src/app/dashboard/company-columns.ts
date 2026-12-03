const BASE_COLUMNS = "id, legal_name, trade_name, default_currency";

/**
 * Columns read for the dashboard company list. activity_codes only exists once
 * migration 20261127110954_company_activity_codes is applied, so it is
 * requested only when the activities flag is enabled.
 */
export function dashboardCompanyColumns(activitiesEnabled: boolean): string {
  return activitiesEnabled ? `${BASE_COLUMNS}, activity_codes` : BASE_COLUMNS;
}
