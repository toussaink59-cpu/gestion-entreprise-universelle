import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { randomBytes, randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { asUserId, type SqlClient } from "./helpers";

const repoRoot = fileURLToPath(new URL("../../../../", import.meta.url));
const migrationName = "20261201114058_account_trial_access_control.sql";

const ids = {
  originalOwner: randomUUID(),
  coOwner: randomUUID(),
  formerOwner: randomUUID(),
  fallbackOwner: randomUUID(),
};

let db: SqlClient;
let companyWithCreator = "";
let companyUsingFallback = "";

async function inviteOwner(
  companyId: string,
  ownerId: string,
  invitedId: string,
) {
  const target = await db.query<{ email: string }>(
    "select email from auth.users where id = $1",
    [invitedId],
  );

  if (!target.rows[0]?.email) {
    throw new Error("Adresse du propriétaire invité introuvable.");
  }

  const tokenHash = randomBytes(32).toString("hex");

  const invitation = await asUserId(db, ownerId, () =>
    db.query<{ membership_id: string }>(
      `select public.create_company_member_invitation(
        $1, $2, $3, $4
      ) as membership_id`,
      [companyId, target.rows[0].email, "owner", tokenHash],
    ),
  );

  const membershipId = invitation.rows[0]?.membership_id;

  if (!membershipId) {
    throw new Error("Invitation du propriétaire non créée.");
  }

  await asUserId(db, invitedId, () =>
    db.query(
      "select public.confirm_company_member_invitation($1)",
      [tokenHash],
    ),
  );

  await asUserId(db, ownerId, () =>
    db.query(
      `update public.company_memberships
       set status = 'active'
       where id = $1`,
      [membershipId],
    ),
  );
}
async function createPreTrialDatabase(): Promise<{
  raw: PGlite;
  client: SqlClient;
}> {
  const raw = new PGlite();

  await raw.exec(
    readFileSync(join(repoRoot, "supabase/tests/auth_shim.sql"), "utf8"),
  );

  const migrationDirs = [
    join(repoRoot, "supabase/migrations"),
    join(repoRoot, "supabase/phase2-migrations"),
  ];

  const files = migrationDirs
    .flatMap((dir) =>
      readdirSync(dir)
        .filter((name) => name.endsWith(".sql") && name < migrationName)
        .map((name) => join(dir, name)),
    )
    .sort();

  for (const file of files) {
    await raw.exec(readFileSync(file, "utf8"));
  }

  const client: SqlClient = {
    query: async <R extends object>(sql: string, params?: unknown[]) => {
      const result = await raw.query<R>(sql, params);
      return {
        rows: result.rows,
        affectedRows: result.affectedRows,
      };
    },
    exec: (sql) => raw.exec(sql),
    close: () => raw.close(),
  };

  return { raw, client };
}

beforeAll(async () => {
  const created = await createPreTrialDatabase();
  db = created.client;

  for (const [name, id] of Object.entries(ids)) {
    await db.query(
      `insert into auth.users (id, email, raw_user_meta_data)
       values ($1, $2, $3)`,
      [
        id,
        `${name}-${id.slice(0, 8)}@example.test`,
        JSON.stringify({ full_name: name }),
      ],
    );
  }

  // Entreprise A : le créateur historique est toujours propriétaire actif.
  companyWithCreator = await asUserId(db, ids.originalOwner, async () => {
    const result = await db.query<{ id: string }>(
      "select public.create_company('Entreprise historique A') as id",
    );
    return result.rows[0].id;
  });

  // Ajout d'un deuxième propriétaire historique.
  await inviteOwner(companyWithCreator, ids.originalOwner, ids.coOwner);

  // Entreprise B : le créateur initial sera rétrogradé avant la migration.
  companyUsingFallback = await asUserId(db, ids.formerOwner, async () => {
    const result = await db.query<{ id: string }>(
      "select public.create_company('Entreprise historique B') as id",
    );
    return result.rows[0].id;
  });

  await inviteOwner(companyUsingFallback, ids.formerOwner, ids.fallbackOwner);

  // Le créateur initial n'est plus propriétaire actif.
  await asUserId(db, ids.fallbackOwner, () =>
  db.query(
    `update public.company_memberships
     set role_code = 'company_admin'
     where company_id = $1 and user_id = $2`,
    [companyUsingFallback, ids.formerOwner],
  ),
);

  // Application de la migration uniquement après création des données historiques.
  await created.raw.exec(
    readFileSync(
      join(repoRoot, "supabase/migrations", migrationName),
      "utf8",
    ),
  );
});

afterAll(async () => {
  if (db) await db.close();
});

describe("Essai gratuit — reprise des entreprises historiques", () => {
  it("préserve les propriétaires actifs sans leur démarrer un essai", async () => {
    const result = await db.query<{
      user_id: string;
      status: string;
      trial_started_at: string | null;
      trial_ends_at: string | null;
    }>(
      `select user_id::text, status, trial_started_at::text, trial_ends_at::text
       from app.account_access
       order by user_id`,
    );

    const statuses = Object.fromEntries(
      result.rows.map((row) => [row.user_id, row.status]),
    );

    expect(statuses).toEqual({
      [ids.originalOwner]: "legacy",
      [ids.coOwner]: "legacy",
      [ids.fallbackOwner]: "legacy",
    });

    for (const row of result.rows) {
      expect(row.trial_started_at).toBeNull();
      expect(row.trial_ends_at).toBeNull();
    }
  });

  it("préfère le créateur historique encore propriétaire actif", async () => {
    const result = await db.query<{
      company_id: string;
      billing_owner_user_id: string;
    }>(
      `select company_id::text, billing_owner_user_id::text
       from app.company_billing_accounts
       where company_id = $1`,
      [companyWithCreator],
    );

    expect(result.rows).toEqual([
      {
        company_id: companyWithCreator,
        billing_owner_user_id: ids.originalOwner,
      },
    ]);
  });

  it("utilise le plus ancien propriétaire actif si le créateur ne l'est plus", async () => {
    const result = await db.query<{
      billing_owner_user_id: string;
    }>(
      `select billing_owner_user_id::text
       from app.company_billing_accounts
       where company_id = $1`,
      [companyUsingFallback],
    );

    expect(result.rows[0].billing_owner_user_id).toBe(ids.fallbackOwner);

    const formerOwnerAccess = await db.query<{ exists: boolean }>(
      `select exists (
         select 1 from app.account_access where user_id = $1
       ) as exists`,
      [ids.formerOwner],
    );

    expect(formerOwnerAccess.rows[0].exists).toBe(false);
  });

  it("conserve les droits d'écriture des propriétaires historiques", async () => {
    for (const [userId, companyId] of [
      [ids.originalOwner, companyWithCreator],
      [ids.coOwner, companyWithCreator],
      [ids.fallbackOwner, companyUsingFallback],
    ]) {
      const allowed = await asUserId(db, userId, async () => {
        const result = await db.query<{ allowed: boolean }>(
          `select app.has_permission(
             $1::uuid, 'quotes', 'create'
           ) as allowed`,
          [companyId],
        );
        return result.rows[0].allowed;
      });

      expect(allowed).toBe(true);
    }
  });

  it("expose le statut legacy aux membres de chaque entreprise historique", async () => {
    const status = await asUserId(db, ids.formerOwner, async () => {
      const result = await db.query<{ access_status: string }>(
        `select access_status
         from public.get_company_access_status($1::uuid)`,
        [companyUsingFallback],
      );
      return result.rows[0].access_status;
    });

    expect(status).toBe("legacy");
  });
});
