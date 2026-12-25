import { copyFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fail, inspect, judge, same, show, types } from '../../shared/checks-lib.mjs'
import { migrated } from '../../shared/migrate.mjs'

const MEMBERS = 'src/members.ts'
const LOANS = 'src/loans.ts'
const RIVAL = '.grader/rival.mjs'

// The tables with both rules in them, for the last task, which must not depend on the first two.
const SQL = `
  CREATE TABLE tools (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, depositPence INTEGER NOT NULL,
    working INTEGER NOT NULL DEFAULT true, note TEXT, addedOn TEXT NOT NULL,
    shelf TEXT NOT NULL DEFAULT 'unsorted'
  );
  CREATE TABLE members (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, joinedOn TEXT NOT NULL
  );
  CREATE UNIQUE INDEX members_email ON members (email);
  CREATE TABLE loans (
    id INTEGER PRIMARY KEY, toolId INTEGER NOT NULL REFERENCES tools (id),
    memberId INTEGER NOT NULL REFERENCES members (id),
    lentOn TEXT NOT NULL, dueOn TEXT NOT NULL, returnedOn TEXT
  );
  CREATE UNIQUE INDEX one_open_loan ON loans (toolId) WHERE returnedOn IS NULL;
`

// What the library already has when the learner's migrations run: one tool lent and back twice.
const HISTORY = `
  INSERT INTO tools (id, name, kind, depositPence, addedOn) VALUES (12, 'Mini lathe', 'power', 8850, '2025-03-02'), (47, 'Scythe', 'garden', 2360, '2025-03-02');
  INSERT INTO members VALUES (8, 'Pim Adair', 'pim@check.example', '2025-03-02'), (21, 'Orla Finch', 'orla@check.example', '2025-03-02');
  INSERT INTO loans VALUES (1, 12, 8, '2025-01-02', '2025-01-09', '2025-01-08'), (2, 12, 8, '2025-02-02', '2025-02-09', '2025-02-08'), (3, 47, 8, '2025-02-02', '2025-02-09', NULL);
`

const tool = (id, name, working = true) => ({
  id,
  name,
  kind: 'hand',
  depositPence: 1900,
  working,
  addedOn: '2025-03-02'
})
const member = (id, name) => ({ id, name, email: `m${id}@check.example`, joinedOn: '2025-03-02' })
const loan = (id, toolId, returnedOn = null) => ({
  id,
  toolId,
  memberId: 77,
  lentOn: '2025-03-04',
  dueOn: '2025-03-11',
  returnedOn
})

const lathe = tool(12, 'Mini lathe')
const scythe = tool(47, 'Scythe')
const awl = tool(31, 'Awl set')
const jigsaw = tool(58, 'Jigsaw', false)
const orla = member(21, 'Orla Finch')
const other = member(77, 'Other desk')
const on = '2025-04-02'
const dueOn = '2025-04-09'

const after = (table) => (res) =>
  `${show(res)}\n${table} afterwards:\n${JSON.stringify(res.tables[table], null, 2)}`

/** Tries one row in the migrated database and takes it out again. */
const accepts = (dir, sql) =>
  inspect(dir, (db) => {
    db.exec('BEGIN')
    try {
      db.exec(sql)
      return true
    } catch {
      return false
    } finally {
      db.exec('ROLLBACK')
    }
  })

/** What to say when the broken rule was not turned into an answer. */
const uncaught = (text) => (error) =>
  /UNIQUE/.test(error)
    ? text
    : /circular/.test(error)
      ? 'What comes back holds a query that never ran, not the row. A query runs when something waits for it.'
      : undefined

const asRow = (value) => value !== null && typeof value === 'object'

export const checks = {
  async join(t) {
    const { dir, problem } = await migrated(t, HISTORY)
    if (problem) return problem
    const twice =
      "INSERT INTO members (name, email, joinedOn) VALUES ('Pim again', 'pim@check.example', '2025-04-02')"
    if (accepts(dir, twice)) {
      return fail(
        'The database refuses an e-mail twice',
        'After your migrations, the database still takes a second member with an e-mail that is already there. The rule has to be on the members table in src/schema.ts, with a migration that brings it to the database.',
        `${twice}\nThe database accepted this row.`
      )
    }
    await copyFile(t.chapterPath('grader/rival.mjs'), join(dir, RIVAL))
    const bo = { name: 'Bo Tarn', email: 'bo@check.example', joinedOn: on }
    const results = await judge(t, {
      dir,
      cases: [
        {
          name: 'Somebody new becomes a member',
          file: MEMBERS,
          fn: 'join',
          args: [bo],
          rows: { members: [orla] },
          onError: uncaught(undefined),
          ok: (value, res) =>
            same(value, { member: { id: value.member.id, ...bo } }) &&
            res.tables.members.length === 2 &&
            res.tables.members.some((row) => same(row, value.member)),
          hint: 'join should put the member in the table and give back { member }, with the whole new row in it, its id included.',
          output: after('members')
        },
        {
          name: 'An e-mail that is taken is an answer, not an error',
          file: MEMBERS,
          fn: 'join',
          args: [{ ...bo, email: orla.email }],
          rows: { members: [orla] },
          ok: (value, res) =>
            same(value, { problem: 'email_taken' }) && res.tables.members.length === 1,
          onError: uncaught(
            'The database refused the second member, as it should, and the error went on to whoever called join. Turn that one error into the answer the task describes.'
          ),
          hint: "This e-mail belongs to another member, so join should give back { problem: 'email_taken' } and leave the table as it was.",
          output: after('members')
        },
        {
          name: 'It also holds when somebody else is faster',
          file: RIVAL,
          fn: 'join',
          args: [bo],
          rows: { members: [orla] },
          ok: (value) => same(value, { problem: 'email_taken' }),
          onError: uncaught(
            'The check let another computer add the same e-mail right before your INSERT. Looking first did not see it, the database refused your row, and nobody turned that error into an answer.'
          ),
          hint: "The check let another computer add the same e-mail right before your INSERT, so the answer should be { problem: 'email_taken' }.",
          output: after('members')
        },
        {
          name: 'Another error is not a taken e-mail',
          file: MEMBERS,
          fn: 'join',
          args: [bo],
          rows: { members: [orla] },
          failOn: 'INSERT ON "members"',
          throws: true,
          ok: () => true,
          hint: 'The check made the disk full, and join did not say so. Only the broken rule about the e-mail is an answer. Every other error should go on to whoever called join.'
        },
        {
          name: 'Neither is a member without a name',
          file: MEMBERS,
          fn: 'join',
          args: [{ ...bo, name: null }],
          rows: { members: [orla] },
          throws: true,
          ok: () => true,
          hint: 'The database refused a member with no name. That is another rule than the one about the e-mail, so its error should go on.'
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, MEMBERS)] : results
  },

  async lend(t) {
    const { dir, problem } = await migrated(t, HISTORY)
    if (problem) return problem
    const second =
      "INSERT INTO loans (toolId, memberId, lentOn, dueOn) VALUES (47, 21, '2025-04-02', '2025-04-09')"
    const free =
      "INSERT INTO loans (toolId, memberId, lentOn, dueOn) VALUES (12, 21, '2025-04-02', '2025-04-09')"
    const allowed = [
      {
        name: 'The database refuses a second open loan of a tool',
        passed: !accepts(dir, second),
        message:
          'After your migrations, the database still takes a loan of a tool that another member has. That rule belongs on the loans table in src/schema.ts, with its migration. If you wrote one, ask what has to be alike before it says no: the member may differ, and two empty values never count as alike.',
        output: `${second}\nThe database accepted this row, and tool 47 had an open loan already.`
      },
      {
        name: 'A tool that is back can be lent again',
        passed: accepts(dir, free),
        message:
          'Your rule forbids too much: tool 12 was lent twice before and is back, and now nobody can borrow it. Only its open loans should count.',
        output: `${free}\nThe database refused this row.`
      }
    ].map((r) => (r.passed ? { name: r.name, passed: true } : r))
    if (allowed.some((r) => !r.passed)) return allowed
    await copyFile(t.chapterPath('grader/rival.mjs'), join(dir, RIVAL))
    const rows = {
      tools: [lathe, scythe, awl, jigsaw],
      members: [orla, other],
      loans: [loan(1, scythe.id), loan(2, lathe.id, '2025-03-10')]
    }
    const ask = (toolId, rest) => ({
      file: LOANS,
      fn: 'lend',
      args: [{ toolId, memberId: orla.id, on, dueOn }],
      rows,
      output: after('loans'),
      ...rest
    })
    const lent = (value, res, toolId) =>
      same(value, {
        loan: { id: value.loan.id, toolId, memberId: orla.id, lentOn: on, dueOn, returnedOn: null }
      }) &&
      res.tables.loans.length === 3 &&
      res.tables.loans.some((row) => same(row, value.loan))
    const refuses = (word) => (value, res) =>
      same(value, { problem: word }) && res.tables.loans.length === 2
    const results = await judge(t, {
      dir,
      cases: [
        ask(awl.id, {
          name: 'A tool that is in can be lent',
          ok: (value, res) => lent(value, res, awl.id),
          hint: 'The awl set is in and works. lend should add one loan and give back { loan } with the whole new row: the tool, the member, the day it was lent and the day it is due.'
        }),
        ask(lathe.id, {
          name: 'A tool that came back can be lent too',
          ok: (value, res) => lent(value, res, lathe.id),
          hint: ({ value }) =>
            value?.loan
              ? 'The mini lathe was lent before and is back. It was lent again, and something in the new row is not what was asked for: the tool, the member, the day it was lent and the day it is due.'
              : 'The mini lathe was lent before and is back, so it can go out again. Look at which loans you count as open.'
        }),
        ask(scythe.id, {
          name: 'A tool that is out is refused',
          ok: refuses('out'),
          onError: uncaught(
            'The scythe is out and the database refused a second loan, and the error went on to whoever called lend. Turn that one error into the answer the task describes.'
          ),
          hint: ({ value, tables }) =>
            tables.loans.length > 2
              ? 'The scythe is out, and it was lent a second time.'
              : asRow(value)
                ? "The scythe is out, so lend should give back { problem: 'out' }."
                : 'The scythe is out. lend should give back an object that says so.'
        }),
        ask(jigsaw.id, {
          name: 'A broken tool is refused',
          ok: refuses('broken'),
          hint: ({ tables }) =>
            tables.loans.length > 2
              ? 'The jigsaw does not work, and it was lent anyway. No rule of the loans table knows about that: which table does?'
              : "The jigsaw does not work, so lend should give back { problem: 'broken' }."
        }),
        ask(awl.id, {
          name: 'Two desks, one tool: only one of them gets it',
          file: RIVAL,
          ok: (value) => same(value, { problem: 'out' }),
          onError: uncaught(
            'The check let another computer lend the same tool right before your INSERT. Your look beforehand did not see it, the database refused your loan, and nobody turned that error into an answer.'
          ),
          hint: "The check let another computer lend the same tool right before your INSERT, so the answer should be { problem: 'out' }."
        }),
        ask(awl.id, {
          name: 'A member who is not there is another error',
          args: [{ toolId: awl.id, memberId: 4040, on, dueOn }],
          throws: true,
          ok: (value, res) => /FOREIGN KEY/.test(res.error),
          hint: 'There is no member 4040, so the database refuses the loan for another reason than a tool that is out. That error should go on as it is.',
          output: undefined
        }),
        ask(awl.id, {
          name: 'So is a tool that is not there',
          args: [{ toolId: 9090, memberId: orla.id, on, dueOn }],
          throws: true,
          ok: (value, res) => /FOREIGN KEY/.test(res.error),
          hint: 'There is no tool 9090. Let the database say so and let its error go on: your code should not stumble over the missing tool first, and it should not call it out or broken.',
          output: undefined
        })
      ]
    })
    return results.every((r) => r.passed)
      ? [...allowed, ...results, await types(t, LOANS)]
      : [...allowed, ...results]
  },

  async 'lend-all'(t) {
    const rows = {
      tools: [lathe, scythe, awl, jigsaw],
      members: [orla, other],
      loans: [loan(1, scythe.id), loan(2, lathe.id, '2025-03-10')]
    }
    const before = 2
    const ask = (toolIds, rest) => ({
      file: LOANS,
      fn: 'lendAll',
      args: [{ memberId: orla.id, toolIds, on, dueOn }],
      rows,
      output: after('loans'),
      ...rest
    })
    const nothing = (res) => res.tables.loans.length === before
    const HALF =
      'The list was refused, but the tools before the one that failed are still lent. Either all of them are lent or none: whatever was written has to be undone together.'
    const refused = (text) => (res) => (nothing(res) ? text : HALF)
    const results = await judge(t, {
      sql: SQL,
      cases: [
        ask([awl.id, lathe.id], {
          name: 'A list that is all in is lent',
          ok: (value, res) =>
            same(
              value.loans.map(({ id, ...rest }) => rest),
              [awl.id, lathe.id].map((toolId) => ({
                toolId,
                memberId: orla.id,
                lentOn: on,
                dueOn,
                returnedOn: null
              }))
            ) && value.loans.every((one) => res.tables.loans.some((row) => same(row, one))),
          hint: ({ value }) =>
            asRow(value) && !Array.isArray(value.loans) && !('problem' in value)
              ? 'lendAll should give back { loans } with the new loans in it. If it is empty here, look at whether something in it is still a promise.'
              : 'Both tools are in, so lendAll should give back { loans }: one whole new row for each tool, in the order of the list, and each of them in the table.'
        }),
        ask([awl.id, lathe.id, scythe.id], {
          name: 'One tool of three is out: nobody gets anything',
          ok: (value, res) => same(value, { problem: 'out', toolId: scythe.id }) && nothing(res),
          onError: () =>
            'The third tool of the list is out. lendAll should say so in its answer instead of throwing.',
          hint: refused(
            'The third tool of the list is out. The answer should have the problem, and the id of that tool as toolId.'
          )
        }),
        ask([awl.id, jigsaw.id, scythe.id], {
          name: 'The first tool that cannot be lent is the one it names',
          ok: (value, res) => same(value, { problem: 'broken', toolId: jigsaw.id }) && nothing(res),
          onError: () =>
            'The second tool of the list does not work. lendAll should say so in its answer instead of throwing.',
          hint: refused(
            'The second tool of this list does not work and the third is out. The answer should name the first of the two, with its own problem.'
          )
        }),
        ask([awl.id, awl.id], {
          name: 'The same tool twice in one list',
          ok: (value, res) => same(value, { problem: 'out', toolId: awl.id }) && nothing(res),
          onError: () =>
            'The awl set is in the list twice. The second time it is already out, and lendAll should say so in its answer instead of throwing.',
          hint: refused(
            'The awl set is in the list twice. Once it is lent it is out, so the second one cannot be lent, and the whole list is refused.'
          )
        }),
        ask([awl.id, lathe.id], {
          name: 'The database fails halfway, and nothing stays',
          failOn: `INSERT ON "loans" WHEN NEW."toolId" = ${lathe.id}`,
          throws: true,
          ok: (value, res) => nothing(res),
          output: (res) => after('loans')(res),
          hint: (res) =>
            nothing(res)
              ? 'The check made the disk full at the second tool, and lendAll did not say so. That is not a tool that is out: undo what was written and let the error go on.'
              : 'The check made the disk full at the second tool, and the first one is still lent. When one of the writes fails, none of them should stay.'
        }),
        ask([lathe.id], {
          name: 'The next list still works',
          ok: (value, res) => value.loans.length === 1 && res.tables.loans.length === before + 1,
          hint: 'After a list that failed, the next one should be lent as usual.'
        })
      ]
    })
    const typed = await types(t, LOANS)
    if (results.every((r) => r.passed)) return [...results, typed]
    // An async callback is why the writes escape the transaction, and TypeScript is the one that says so.
    return /DrizzleTypeError/.test(typed.output)
      ? [
          {
            name: 'The transaction holds all of the work',
            passed: false,
            message:
              'The function you hand to the transaction is async. With this database the transaction ends as soon as that function waits for the first time, so the writes after that are on their own and nothing undoes them. The lesson shows how to run a query without waiting.',
            output: typed.output
          },
          ...results
        ]
      : results
  }
}
