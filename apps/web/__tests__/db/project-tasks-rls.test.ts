import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { asUser, createMigratedDb, ids, seed, type TestDb, type Who } from './helpers'

let t: TestDb
let projectId: string

const q = <R extends object = Record<string, unknown>>(sql: string, params?: unknown[]) =>
  t.db.query<R>(sql, params)

beforeAll(async () => {
  t = await seed(await createMigratedDb())

  // Active uniquement l'activité projets dans l'entreprise fictive A.
  await q(
    `UPDATE public.companies
     SET activity_codes = ARRAY['projects']::text[]
     WHERE id = $1`,
    [t.companyA],
  )

  // Frank devient responsable opérationnel pour ce scénario de test.
  await q(
    `UPDATE public.company_memberships
     SET role_code = 'operations'
     WHERE company_id = $1 AND user_id = $2`,
    [t.companyA, ids.frank],
  )

  // Le propriétaire crée le projet et ses deux tâches.
  const project = await asUser(t.db, 'alice', () =>
    q<{ id: string }>(
      `INSERT INTO public.projects (company_id, name, project_type)
       VALUES ($1, 'RLS visibility test', 'project')
       RETURNING id`,
      [t.companyA],
    ),
  )

  projectId = project.rows[0].id

  await asUser(t.db, 'alice', () =>
    q(
      `INSERT INTO public.project_tasks
         (company_id, project_id, title, assigned_to)
       VALUES
         ($1, $2, 'Task assigned to Dave', $3),
         ($1, $2, 'Task assigned to Frank', $4)`,
      [t.companyA, projectId, ids.dave, ids.frank],
    ),
  )
})

afterAll(async () => {
  await t.db.close()
})

async function visibleTaskTitles(who: Who): Promise<string[]> {
  const result = await asUser(t.db, who, () =>
    q<{ title: string }>(
      `SELECT title
       FROM public.project_tasks
       WHERE project_id = $1
       ORDER BY title`,
      [projectId],
    ),
  )

  return result.rows.map((row) => row.title)
}

describe('project_tasks SELECT RLS', () => {
  it('le responsable opérationnel voit toutes les tâches', async () => {
    expect(await visibleTaskTitles('frank')).toEqual([
      'Task assigned to Dave',
      'Task assigned to Frank',
    ])
  })

  it('la finance voit toutes les tâches', async () => {
    expect(await visibleTaskTitles('carol')).toEqual([
      'Task assigned to Dave',
      'Task assigned to Frank',
    ])
  })

  it('l’auditeur voit toutes les tâches', async () => {
    expect(await visibleTaskTitles('erin')).toEqual([
      'Task assigned to Dave',
      'Task assigned to Frank',
    ])
  })

  it('l’employé voit uniquement la tâche qui lui est assignée', async () => {
    expect(await visibleTaskTitles('dave')).toEqual([
      'Task assigned to Dave',
    ])
  })
})