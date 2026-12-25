import { copyFile } from 'node:fs/promises'
import { inspect, judge, kit, same, sandbox, types } from '../../shared/checks-lib.mjs'
import { migrated } from '../../shared/migrate.mjs'

const BOARD = 'src/board.ts'
const SCHEMA = 'src/schema.ts'

// The tables as they are when the issue starts, so no task depends on another.
const SQL = `
  CREATE TABLE tools (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, depositPence INTEGER NOT NULL,
    working INTEGER NOT NULL DEFAULT true, note TEXT, addedOn TEXT NOT NULL,
    shelf TEXT NOT NULL DEFAULT 'unsorted'
  );
  CREATE TABLE members (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, joinedOn TEXT NOT NULL
  );
  CREATE TABLE loans (
    id INTEGER PRIMARY KEY, toolId INTEGER NOT NULL REFERENCES tools (id),
    memberId INTEGER NOT NULL REFERENCES members (id),
    lentOn TEXT NOT NULL, dueOn TEXT NOT NULL, returnedOn TEXT
  );
`

const tool = (id, name, depositPence = 1900) => ({
  id,
  name,
  kind: 'hand',
  depositPence,
  working: true,
  addedOn: '2025-03-02'
})
const member = (id, name) => ({
  id,
  name,
  email: `m${id}@check.example`,
  joinedOn: '2025-03-02'
})
const loan = (id, toolId, memberId, dueOn, returnedOn = null) => ({
  id,
  toolId,
  memberId,
  lentOn: '2025-03-04',
  dueOn,
  returnedOn
})

const awl = tool(31, 'Awl set', 710)
const lathe = tool(12, 'Mini lathe', 8850)
const scythe = tool(47, 'Scythe', 2360)
const orla = member(21, 'Orla Finch')
const pim = member(8, 'Pim Adair')
const zed = member(35, 'Zed Bright')

const sent = (res) => {
  const times = new Map()
  for (const sql of res.sql) times.set(sql, (times.get(sql) ?? 0) + 1)
  return [...times].map(([sql, n]) => `${n} x ${sql}`).join('\n')
}

export const checks = {
  async board(t) {
    const small = {
      tools: [scythe, awl, lathe],
      members: [orla, pim],
      loans: [
        loan(1, scythe.id, pim.id, '2025-01-09', '2025-01-08'),
        loan(2, scythe.id, orla.id, '2025-02-09', '2025-02-10'),
        loan(3, lathe.id, orla.id, '2025-01-19', '2025-01-20'),
        loan(4, lathe.id, pim.id, '2025-04-11')
      ]
    }
    const many = Array.from({ length: 9 }, (_, i) =>
      tool(100 + i, `Tool ${String.fromCharCode(65 + i)}`)
    )
    const large = {
      tools: many,
      members: [orla, pim],
      loans: many
        .slice(0, 7)
        .map((one, i) => loan(200 + i, one.id, i % 2 ? orla.id : pim.id, `2025-04-1${i}`))
    }
    let few
    const results = await judge(t, {
      sql: SQL,
      cases: [
        {
          name: 'Every tool is on the board once, with who has it now',
          file: BOARD,
          fn: 'board',
          rows: small,
          ok: (value, res) => {
            few = res.sql.length
            return same(value, [
              { name: 'Awl set', borrower: null, dueOn: null },
              { name: 'Mini lathe', borrower: 'Pim Adair', dueOn: '2025-04-11' },
              { name: 'Scythe', borrower: null, dueOn: null }
            ])
          },
          hint: ({ value }) => {
            if (!Array.isArray(value))
              return 'board should give back a list with one object per tool.'
            const names = value.map((row) => row?.name)
            if (new Set(names).size < names.length)
              return 'A tool is on the board more than once. The scythe was lent and brought back twice: which loans should be joined to a tool?'
            if (!names.includes('Awl set'))
              return 'The awl set was never lent, and it is missing. A tool nobody has is still on the board.'
            if (!names.includes('Scythe'))
              return 'The scythe has been lent before and is back on its shelf, and it is missing. Look at where you say that a loan has to be open: that decides whether the tool goes away with its old loans.'
            if (!same(names, ['Awl set', 'Mini lathe', 'Scythe']))
              return 'The board should have every tool once, sorted by name.'
            return 'Each row says name, borrower and dueOn. The last two are about the loan that is open now, and both are null for a tool that is in.'
          }
        },
        {
          name: 'More tools do not take more statements',
          file: BOARD,
          fn: 'board',
          rows: large,
          ok: (value, res) =>
            value.length === 9 &&
            value[8].borrower === null &&
            value[1].borrower === 'Orla Finch' &&
            res.sql.length === few,
          hint: ({ value, sql }) =>
            Array.isArray(value) && value.length === 9 && sql.length !== few
              ? `A library with 3 tools took ${few} statements, and one with 9 tools took ${sql.length}. The number should stay the same however many tools there are.`
              : 'This library has nine tools, seven of them out. Each should be on the board once, with who has it.',
          output: (res) => `sent to the database:\n${sent(res)}`
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, BOARD)] : results
  },

  async overdue(t) {
    const today = '2025-05-20'
    const ask = (rest) => ({
      file: BOARD,
      fn: 'overdueByMember',
      args: [today],
      onError: (error) =>
        /BigInt/.test(error)
          ? 'One of the figures came back as a BigInt, a kind of number that ordinary sums and JSON cannot use. Have Drizzle turn it into a plain number.'
          : undefined,
      ...rest
    })
    const values = await judge(t, {
      sql: SQL,
      cases: [
        ask({
          name: 'Late tools are counted per member, and their deposits added up',
          rows: {
            tools: [awl, lathe, scythe, tool(50, 'Pick', 640), tool(51, 'Rake', 555)],
            members: [orla, pim, zed],
            loans: [
              loan(1, awl.id, orla.id, '2025-05-02'),
              loan(2, lathe.id, pim.id, '2025-05-19'),
              loan(3, scythe.id, pim.id, '2025-04-30'),
              loan(4, 50, orla.id, '2025-05-20'),
              loan(5, 51, zed.id, '2025-06-01'),
              loan(6, 51, orla.id, '2025-01-09', '2025-02-11')
            ]
          },
          ok: (value) =>
            same(value, [
              { member: 'Pim Adair', late: 2, depositPence: 11210 },
              { member: 'Orla Finch', late: 1, depositPence: 710 }
            ]),
          hint: ({ value }) => {
            if (!Array.isArray(value))
              return 'overdueByMember should give back a list with one object per member.'
            if (value.some((row) => typeof row?.depositPence === 'string'))
              return 'The deposits are added up, but the total is a text. Drizzle gives back what the database driver says for a sum, unless you tell it what to make of it.'
            if (value.some((row) => row?.member === 'Zed Bright'))
              return 'Zed has a tool out, but it is not due yet. Only members with something late belong in the list.'
            const names = value.map((row) => row?.member)
            if (new Set(names).size < names.length)
              return 'A member is in the list more than once. One row stands for one member, with all their late tools in it. Look at what you group by.'
            const line = value.find((row) => row?.member === 'Orla Finch')
            if (line?.late === 3)
              return 'Orla has one late tool. The check also gave them a tool due today, which is still on time, and one that came back long ago.'
            if (line?.late === 2)
              return 'Orla has one late tool, and the list says two. A tool that is due today is not late yet, and a tool that is back is not late any more.'
            if (value[0]?.member === 'Orla Finch')
              return 'The member with the most late tools comes first.'
            return 'Each row says member, late and depositPence: how many tools of that member are late, and what their deposits add up to.'
          }
        }),
        ask({
          name: 'Two members with the same name stay two members',
          rows: {
            tools: [awl, lathe, scythe],
            members: [member(4, 'Kit Lowe'), member(9, 'Kit Lowe'), orla],
            loans: [
              loan(1, awl.id, 4, '2025-05-02'),
              loan(2, lathe.id, 9, '2025-05-03'),
              loan(3, scythe.id, 9, '2025-05-04')
            ]
          },
          ok: (value) =>
            same(value, [
              { member: 'Kit Lowe', late: 2, depositPence: 11210 },
              { member: 'Kit Lowe', late: 1, depositPence: 710 }
            ]),
          hint: 'This library has two members with the same name, one with two late tools and one with one. What tells two members apart?'
        }),
        ask({
          name: 'Members with as many late tools are sorted by name',
          rows: {
            tools: [awl, lathe, scythe],
            members: [zed, orla, pim],
            loans: [
              loan(1, awl.id, zed.id, '2025-05-02'),
              loan(2, lathe.id, orla.id, '2025-05-03'),
              loan(3, scythe.id, pim.id, '2025-05-04')
            ]
          },
          ok: (value) =>
            same(
              value.map((row) => row.member),
              ['Orla Finch', 'Pim Adair', 'Zed Bright']
            ),
          hint: 'All three have one late tool. When the counts are equal, the names decide the order.'
        }),
        ask({
          name: 'Nobody late gives an empty list',
          rows: { tools: [awl], members: [orla], loans: [loan(1, awl.id, orla.id, '2025-05-21')] },
          ok: (value) => same(value, []),
          hint: 'Nothing is late in this library, so the list should be empty.'
        })
      ]
    })
    if (values.some((r) => !r.passed)) return values

    const dir = await sandbox(t, SQL)
    await copyFile(t.chapterPath('grader/fetched.mjs'), `${dir}/.grader/fetched.mjs`)
    const history = Array.from({ length: 24 }, (_, i) =>
      loan(300 + i, scythe.id, i % 2 ? orla.id : zed.id, '2025-02-01', '2025-02-01')
    )
    const five = [awl, lathe, scythe, tool(50, 'Pick'), tool(51, 'Rake')]
    const late = five.map((one, i) => loan(400 + i, one.id, pim.id, '2025-05-0' + (i + 1)))
    const work = await judge(t, {
      dir,
      cases: [
        {
          name: 'The database does the counting and the adding',
          file: '.grader/fetched.mjs',
          fn: 'overdueByMember',
          args: [today],
          rows: { tools: five, members: [orla, pim, zed], loans: [...history, ...late] },
          ok: ({ answer, rows }, res) =>
            answer.length === 1 && answer[0].late === 5 && rows <= 3 && res.sql.length <= 3,
          hint: ({ value, sql }) =>
            value?.rows > 3
              ? `The list is right, but your code fetched ${value.rows} rows to make it, and only one member is late. The counting and the adding belong in the query.`
              : `The list is right, but it took ${sql.length} statements. One question to the database is enough.`,
          output: (res) => `rows fetched: ${res.value?.rows}\nsent to the database:\n${sent(res)}`
        }
      ]
    })
    return work.every((r) => r.passed)
      ? [...values, ...work, await types(t, BOARD)]
      : [...values, ...work]
  },

  async index(t) {
    const rows = `
      INSERT INTO tools (id, name, kind, depositPence, addedOn) VALUES (12, 'Mini lathe', 'power', 8850, '2025-03-02'), (47, 'Scythe', 'garden', 2360, '2025-03-02');
      INSERT INTO members VALUES (8, 'Pim Adair', 'pim@check.example', '2025-03-02');
      INSERT INTO loans VALUES (1, 12, 8, '2025-01-02', '2025-01-09', '2025-01-08'), (2, 12, 8, '2025-02-02', '2025-02-09', '2025-02-08'), (3, 47, 8, '2025-02-02', '2025-02-09', NULL);
    `
    const { dir, problem } = await migrated(t, rows)
    if (problem) return problem
    const ask = 'SELECT * FROM loans WHERE toolId = 12 AND returnedOn IS NULL'
    const steps = (at) =>
      inspect(at, (db) => db.query(`EXPLAIN QUERY PLAN ${ask}`).map((row) => row.detail))
    const finds = (plan) =>
      plan.some((step) => /SEARCH loans USING (COVERING )?INDEX .*\btoolId=\?/i.test(step))
    const plan = steps(dir)
    const shown = `EXPLAIN QUERY PLAN ${ask}\n${plan.join('\n')}`
    const results = [
      {
        name: 'The open loan of one tool is found through an index',
        passed: finds(plan),
        message: finds(plan)
          ? undefined
          : plan.some((step) => /SEARCH/.test(step))
            ? 'The database uses your index, but not to find the tool: it walks through all the loans the index gives it to see which are about this one. Compare the columns in the brackets of the plan with the question.'
            : 'The database still reads every loan to find the open one of a single tool. Which column of loans does the question start from? If you added an index, look at which columns it holds, and in which order.',
        output: finds(plan) ? undefined : shown
      }
    ]
    if (!results[0].passed) return results
    const again = inspect(dir, (db) => {
      try {
        // Back on a day it had come back before, because it was lent for an afternoon.
        db.exec("INSERT INTO loans VALUES (9, 12, 8, '2025-02-08', '2025-02-15', '2025-02-08')")
      } catch (error) {
        return error.message
      }
    })
    results.push({
      name: 'A tool can still be lent again',
      passed: again === undefined,
      message:
        again &&
        'With your index in place, a tool that came back cannot be lent a second time. This index should only help to find loans, not forbid any.',
      output: again
    })
    const pushed = await sandbox(t)
    const push = await kit(t, pushed, 'push')
    const known = push.ok && finds(steps(pushed))
    results.push({
      name: 'schema.ts knows about the index',
      passed: known,
      message: known
        ? undefined
        : 'A migration makes the index, but src/schema.ts does not mention it, so the next person to read the tables will not know it is there.',
      output: known ? undefined : push.output
    })
    return results.every((r) => r.passed) ? [...results, await types(t, SCHEMA)] : results
  }
}
