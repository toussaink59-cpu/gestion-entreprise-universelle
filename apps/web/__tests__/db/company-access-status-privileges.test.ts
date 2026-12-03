import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createMigratedDb, type SqlClient } from "./helpers";

let db: SqlClient;

beforeAll(async () => {
  db = await createMigratedDb();
});

afterAll(async () => {
  await db.close();
});

describe("Sécurité — get_company_access_status", () => {
  it("n'est exécutable que par authenticated", async () => {
    const row = (
      await db.query<{ authenticated: boolean; anon: boolean; service_role: boolean }>(`
        select
          has_function_privilege('authenticated', 'public.get_company_access_status(uuid)', 'EXECUTE') as authenticated,
          has_function_privilege('anon', 'public.get_company_access_status(uuid)', 'EXECUTE') as anon,
          has_function_privilege('service_role', 'public.get_company_access_status(uuid)', 'EXECUTE') as service_role
      `)
    ).rows[0];

    expect(row).toEqual({ authenticated: true, anon: false, service_role: false });
  });
});
