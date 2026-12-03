import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { asAnon, asUserId, createMigratedDb, seed, type TestDb } from "./helpers";

let t: TestDb;

const q = <R extends object = Record<string, unknown>>(sql: string, params?: unknown[]) =>
  t.db.query<R>(sql, params);

beforeAll(async () => {
  t = await seed(await createMigratedDb());
});

afterAll(async () => {
  await t.db.close();
});

async function createUser() {
  const id = (await q<{ id: string }>("select gen_random_uuid()::text as id")).rows[0].id;
  await q("insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)", [
    id,
    `activities-owner-${id}@example.test`,
    JSON.stringify({ full_name: "Propriétaire activités" }),
  ]);
  return id;
}

function createWithActivities(userId: string, activities: unknown) {
  return asUserId(t.db, userId, async () => {
    const result = await q<{ id: string }>(
      `select public.create_company_with_activities(
         'Entreprise activités', null, 'BF', 'XOF', 'Africa/Ouagadougou', $1::text[]
       ) as id`,
      [activities],
    );
    return result.rows[0].id;
  });
}

async function activityCodesOf(companyId: string) {
  return (
    await q<{ activity_codes: string[] }>(
      "select activity_codes from public.companies where id = $1",
      [companyId],
    )
  ).rows[0].activity_codes;
}

describe("create_company_with_activities", () => {
  it("stores the activities sorted and makes the caller the owner", async () => {
    const userId = await createUser();
    const companyId = await createWithActivities(userId, ["projects", "btp"]);

    expect(await activityCodesOf(companyId)).toEqual(["btp", "projects"]);

    const owner = await q<{ role_code: string; status: string }>(
      "select role_code, status from public.company_memberships where company_id = $1 and user_id = $2",
      [companyId, userId],
    );
    expect(owner.rows).toEqual([{ role_code: "owner", status: "active" }]);
  });

  it.each([
    ["an empty list", []],
    ["more than three activities", ["btp", "commerce", "projects", "btp"]],
    ["an unknown activity", ["unknown"]],
    ["a null activity", [null]],
    ["a duplicate activity", ["btp", "btp"]],
  ])("rejects %s", async (_label, activities) => {
    const userId = await createUser();
    await expect(createWithActivities(userId, activities)).rejects.toThrow(
      /invalid company activit|duplicate company activity/,
    );
  });

  it("is not executable by a visitor who is not signed in", async () => {
    await expect(
      asAnon(t.db, () =>
        q(
          `select public.create_company_with_activities(
             'Entreprise anonyme', null, 'BF', 'XOF', 'Africa/Ouagadougou', array['btp']
           )`,
        ),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("keeps the original create_company working, with no activities", async () => {
    const userId = await createUser();
    const companyId = await asUserId(t.db, userId, async () => {
      const result = await q<{ id: string }>(
        "select public.create_company($1::text, $2::text) as id",
        ["Entreprise sans activité", null],
      );
      return result.rows[0].id;
    });

    expect(await activityCodesOf(companyId)).toEqual([]);
  });

  it("rejects invalid activity lists written directly to the table", async () => {
    const userId = await createUser();
    const companyId = await createWithActivities(userId, ["btp"]);

    await expect(
      q("update public.companies set activity_codes = array['btp','btp'] where id = $1", [companyId]),
    ).rejects.toThrow(/companies_activity_codes_valid_check/);
  });
});
