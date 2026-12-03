/**
 * Feature gates for server-rendered application modules.
 *
 * Invoices stay disabled unless the database migration and its smoke tests
 * have been completed in the target environment.
 */
export function isInvoiceModuleEnabled(): boolean {
  return process.env.POLYGEST_INVOICES_ENABLED === "true";
}

/**
 * Company activities (btp, commerce, projects) are stored by the database
 * function create_company_with_activities, created by migration
 * 20261127110954_company_activity_codes.
 *
 * Keep this flag disabled in every environment where that migration has not
 * been applied and verified. While it is disabled, company creation uses the
 * original create_company function and the activity question is not shown.
 */
export function isCompanyActivitiesEnabled(): boolean {
  return process.env.POLYGEST_COMPANY_ACTIVITIES_ENABLED === "true";
}

/**
 * Projets / BTP module (routes, server actions, navigation).
 *
 * Disabled by default. Enable only in environments where the Projets
 * migrations and their row-level security have been applied and verified.
 */
export function isProjectsModuleEnabled(): boolean {
  return process.env.POLYGEST_PROJECTS_ENABLED === "true";
}
