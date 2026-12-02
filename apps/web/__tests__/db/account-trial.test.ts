import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  asAnon,
  asUserId,
  createMigratedDb,
  ids,
  seed,
  type TestDb,
} from "./helpers";

let t: TestDb;

const q = <R extends object = Record<string, unknown>>(
  sql: string,
  params?: unknown[],
) => t.db.query<R>(sql, params);

beforeAll(async () => {
  t = await seed(await createMigratedDb());
});

afterAll(async () => {
  await t.db.close();
});

async function createTestUser(label: string) {
  const result = await q<{ id: string }>(
    "select gen_random_uuid()::text as id",
  );
  const userId = result.rows[0].id;

  await q(
    "insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)",
    [
      userId,
      `${label}-${userId.slice(0, 8)}@example.test`,
      JSON.stringify({ full_name: label }),
    ],
  );

  return userId;
}

async function createCompany(userId: string, name: string) {
  return asUserId(t.db, userId, async () => {
    const result = await q<{ id: string }>(
      "select public.create_company($1::text) as id",
      [name],
    );
    return result.rows[0].id;
  });
}

async function permission(
  userId: string,
  companyId: string,
  module: string,
  action: string,
) {
  return asUserId(t.db, userId, async () => {
    const result = await q<{ allowed: boolean }>(
      `select app.has_permission(
        $1::uuid, $2::text, $3::text
      ) as allowed`,
      [companyId, module, action],
    );
    return result.rows[0].allowed;
  });
}

async function accessStatus(userId: string, companyId: string) {
  return asUserId(t.db, userId, async () => {
    const result = await q<{
      access_status: string;
      days_remaining: number | null;
    }>(
      `select access_status, days_remaining
       from public.get_company_access_status($1::uuid)`,
      [companyId],
    );
    return result.rows[0];
  });
}

describe("Essai gratuit — accès par compte", () => {
  it("ne démarre pas à l'inscription, mais à la première entreprise", async () => {
    const userId = await createTestUser("trial-first-company");

    const before = await q<{ exists: boolean }>(
      `select exists (
        select 1 from app.account_access where user_id = $1
      ) as exists`,
      [userId],
    );

    expect(before.rows[0].exists).toBe(false);

    const companyId = await createCompany(userId, "Première entreprise");

    const result = await q<{
      status: string;
      duration_seconds: number;
      billing_owner_user_id: string;
    }>(
      `select
         aa.status,
         extract(epoch from (aa.trial_ends_at - aa.trial_started_at))::integer
           as duration_seconds,
         cba.billing_owner_user_id::text as billing_owner_user_id
       from app.account_access aa
       join app.company_billing_accounts cba
         on cba.billing_owner_user_id = aa.user_id
       where aa.user_id = $1
         and cba.company_id = $2`,
      [userId, companyId],
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].status).toBe("trial");
    expect(Number(result.rows[0].duration_seconds)).toBe(14 * 24 * 60 * 60);
    expect(result.rows[0].billing_owner_user_id).toBe(userId);
  });

  it("ne prolonge pas l'essai lors de créations supplémentaires", async () => {
    const userId = await createTestUser("trial-multiple-companies");

    const firstCompany = await createCompany(userId, "Entreprise initiale");

    const firstDates = await q<{
      trial_started_at: string;
      trial_ends_at: string;
    }>(
      `select trial_started_at::text, trial_ends_at::text
       from app.account_access where user_id = $1`,
      [userId],
    );

    await createCompany(userId, "Deuxième entreprise");
    await createCompany(userId, "Troisième entreprise");

    const finalDates = await q<{
      trial_started_at: string;
      trial_ends_at: string;
    }>(
      `select trial_started_at::text, trial_ends_at::text
       from app.account_access where user_id = $1`,
      [userId],
    );

    const mappings = await q<{ total: number }>(
      `select count(*)::integer as total
       from app.company_billing_accounts
       where billing_owner_user_id = $1`,
      [userId],
    );

    expect(finalDates.rows[0]).toEqual(firstDates.rows[0]);
    expect(mappings.rows[0].total).toBe(3);

    const owner = await q<{ billing_owner_user_id: string }>(
      `select billing_owner_user_id::text
       from app.company_billing_accounts
       where company_id = $1`,
      [firstCompany],
    );

    expect(owner.rows[0].billing_owner_user_id).toBe(userId);
  });

  it("conserve la lecture et l'export, mais bloque les écritures après 14 jours", async () => {
    const userId = await createTestUser("trial-expiration");
    const companyId = await createCompany(userId, "Entreprise en essai");

    await q(
      `update app.account_access
       set trial_started_at = statement_timestamp() - interval '15 days',
           trial_ends_at = statement_timestamp() - interval '1 day'
       where user_id = $1`,
      [userId],
    );

    expect(
      await permission(userId, companyId, "quotes", "create"),
    ).toBe(false);

    expect(
      await permission(userId, companyId, "quotes", "read"),
    ).toBe(true);

    const exportModules = await q<{ module: string }>(
      `select module
       from public.role_permissions
       where role_code = 'owner' and action = 'export'
       order by module
       limit 1`,
    );

    expect(exportModules.rows.length).toBeGreaterThan(0);

    expect(
      await permission(
        userId,
        companyId,
        exportModules.rows[0].module,
        "export",
      ),
    ).toBe(true);

    const status = await accessStatus(userId, companyId);
    expect(status.access_status).toBe("read_only");
    expect(status.days_remaining).toBe(0);

    await expect(
      createCompany(userId, "Entreprise après expiration"),
    ).rejects.toThrow(/free trial has expired/i);
  });

  it("fait dépendre les collaborateurs du propriétaire de facturation", async () => {
    // Sélectionner les permissions réellement accordées au rôle de Carol.
    const collaboratorWrite = await q<{ module: string; action: string }>(
      `select rp.module, rp.action
       from public.company_memberships m
       join public.role_permissions rp on rp.role_code = m.role_code
       where m.company_id = $1
         and m.user_id = $2
         and m.status = 'active'
         and rp.action not in ('read', 'export')
       order by rp.module, rp.action
       limit 1`,
      [t.companyA, ids.carol],
    );
    expect(collaboratorWrite.rows).toHaveLength(1);

    const collaboratorRead = await q<{ module: string }>(
      `select rp.module
       from public.company_memberships m
       join public.role_permissions rp on rp.role_code = m.role_code
       where m.company_id = $1
         and m.user_id = $2
         and m.status = 'active'
         and rp.action = 'read'
       order by rp.module
       limit 1`,
      [t.companyA, ids.carol],
    );
    expect(collaboratorRead.rows).toHaveLength(1);

    await q(
      `update app.account_access
       set status = 'legacy'
       where user_id = $1`,
      [ids.alice],
    );

    // Le statut de l'entreprise A dépend d'Alice, pas du compte de Carol.
    expect(
      await permission(ids.carol, t.companyA, collaboratorWrite.rows[0].module, collaboratorWrite.rows[0].action),
    ).toBe(true);

    expect(
      (await accessStatus(ids.carol, t.companyA)).access_status,
    ).toBe("legacy");

    // La première entreprise indépendante de Carol démarre son propre essai.
    const carolCompany = await createCompany(ids.carol, "Entreprise de Carol");

    const carolAccess = await q<{ status: string }>(
      `select status from app.account_access where user_id = $1`,
      [ids.carol],
    );

    expect(carolAccess.rows[0].status).toBe("trial");

    // L'expiration d'Alice bloque les écritures de Carol dans l'entreprise A,
    // mais n'affecte pas l'essai indépendant de Carol.
    await q(
      `update app.account_access
       set status = 'trial',
           trial_started_at = statement_timestamp() - interval '15 days',
           trial_ends_at = statement_timestamp() - interval '1 day'
       where user_id = $1`,
      [ids.alice],
    );

    expect(
      await permission(ids.carol, t.companyA, collaboratorWrite.rows[0].module, collaboratorWrite.rows[0].action),
    ).toBe(false);

    expect(
      await permission(ids.carol, t.companyA, collaboratorRead.rows[0].module, "read"),
    ).toBe(true);

    expect(
      await permission(ids.carol, carolCompany, "quotes", "create"),
    ).toBe(true);
  });

  it("interdit l'accès direct aux tables privées et au contrôle interne", async () => {
    await expect(
      asUserId(t.db, ids.alice, () =>
        q("select user_id from app.account_access"),
      ),
    ).rejects.toThrow(/permission denied/i);

    await expect(
      asUserId(t.db, ids.alice, () =>
        q("select company_id from app.company_billing_accounts"),
      ),
    ).rejects.toThrow(/permission denied/i);

    await expect(
      asUserId(t.db, ids.alice, () =>
        q("select app.account_can_write($1::uuid)", [ids.alice]),
      ),
    ).rejects.toThrow(/permission denied/i);
  });

  it("ne révèle pas le statut d'une entreprise à un compte étranger", async () => {
    await expect(
      asUserId(t.db, ids.mallory, () =>
        q(
          "select * from public.get_company_access_status($1::uuid)",
          [t.companyA],
        ),
      ),
    ).rejects.toThrow(/active company membership required/i);
  });

  it("interdit l'appel anonyme à la fonction de statut", async () => {
    await expect(
      asAnon(t.db, () =>
        q(
          "select * from public.get_company_access_status($1::uuid)",
          [t.companyA],
        ),
      ),
    ).rejects.toThrow(/permission denied/i);
  });
});