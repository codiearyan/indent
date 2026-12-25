import { existsSync } from 'node:fs'
import { cp, mkdir, readdir, rename } from 'node:fs/promises'
import { join } from 'node:path'
import { fail, inspect, judge, kit, reads, same, sandbox, types } from '../../shared/checks-lib.mjs'

const SCHEMA = 'src/schema.ts'
const LOANS = 'src/loans.ts'
const GIVEN = [
  '20260503090000_start',
  '20260504090000_shelf',
  '20260504100000_fill_shelves',
  '20260505090000_members'
]

// The tables as Task 1 leaves them, made here so the later tasks never depend on it.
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
  id INTEGER PRIMARY KEY, toolId INTEGER NOT NULL REFERENCES tools(id),
  memberId INTEGER NOT NULL REFERENCES members(id),
  lentOn TEXT NOT NULL, dueOn TEXT NOT NULL, returnedOn TEXT
)`

const tool = (id, name, kind = 'hand') => ({
  id,
  name,
  kind,
  depositPence: 1240,
  addedOn: '2026-01-10'
})
const member = (id, name) => ({ id, name, email: `m${id}@test.example`, joinedOn: '2026-01-11' })
const loan = (id, toolId, memberId, lentOn, dueOn, returnedOn = null) => ({
  id,
  toolId,
  memberId,
  lentOn,
  dueOn,
  returnedOn
})

const spade = tool(4, 'Spade', 'garden')
const jigsaw = tool(9, 'Jigsaw', 'power')
const clamp = tool(15, 'Clamp')
const mallet = tool(18, 'Mallet')
const anya = member(21, 'Anya Holt')
const bram = member(22, 'Bram Osei')
const cato = member(23, 'Cato Lind')

const said = (output) =>
  output
    .split('\n')
    .filter((line) => !/^(No config path|Reading config|Using ')|^\s+at |^\s*$/.test(line))
    .join('\n')

const insert = (db, table, row) => {
  const keys = Object.keys(row)
  const values = Object.values(row).map((v) =>
    v === null ? 'NULL' : typeof v === 'number' ? v : `'${v}'`
  )
  db.exec(`INSERT INTO ${table} (${keys.join(', ')}) VALUES (${values.join(', ')})`)
}
/** What the database says to one loan, which is taken back afterwards. */
const offer = (dir, row) =>
  inspect(dir, (db) => {
    db.exec('BEGIN')
    try {
      insert(db, 'loans', row)
      return undefined
    } catch (error) {
      return error.message
    } finally {
      db.exec('ROLLBACK')
    }
  })

const COLUMNS = {
  toolId: { type: 'INTEGER', holds: 'a whole number', needed: true },
  memberId: { type: 'INTEGER', holds: 'a whole number', needed: true },
  lentOn: { type: 'TEXT', holds: 'text, as every date in this library is', needed: true },
  dueOn: { type: 'TEXT', holds: 'text, as every date in this library is', needed: true },
  returnedOn: { type: 'TEXT', holds: 'text, as every date in this library is', needed: false }
}
const flat = (name) => name.toLowerCase().replaceAll('_', '')

function columnProblem(columns, name) {
  const { type, holds, needed } = COLUMNS[name]
  const column = columns.find((c) => c.name === name)
  if (!column) {
    const near = columns.find((c) => flat(c.name) === flat(name))
    return near
      ? `The table has a column called ${near.name}. The rest of the code calls it ${name}, letter for letter.`
      : `The loans table has no column called ${name}.`
  }
  if (column.type.toUpperCase() !== type) return `${name} should hold ${holds}.`
  if (needed && !column.notnull) {
    return `The database would accept a loan without a ${name}. A loan always has one.`
  }
  if (!needed && column.notnull) {
    return `The database asks for a ${name} on every loan. What would it be while the tool is still out?`
  }
}

const onError = (error) =>
  /BigInt/.test(error)
    ? 'A number comes back as a BigInt, such as 3n. That is what this driver gives for raw SQL in a select. Use the counting function of Drizzle, or tell the raw SQL that it holds a number.'
    : /no such column|undefined|null \(/i.test(error)
      ? 'Your function threw an error. When it is about a column of loans, look at the table from Task 1 first.'
      : 'Your function threw an error. Read it below.'

/** The cases build on each other, so what comes after the first problem would only distract. */
async function finish(t, results) {
  const first = results.findIndex((r) => !r.passed)
  return first < 0 ? [...results, await types(t, LOANS)] : results.slice(0, first + 1)
}

export const checks = {
  async 'loans-table'(t) {
    const dir = await sandbox(t)
    const folder = join(dir, 'drizzle')
    const waiting = join(dir, '.grader', 'migrations')
    if (existsSync(folder)) await rename(folder, waiting)
    else await mkdir(waiting)
    await mkdir(folder)
    const names = (await readdir(waiting))
      .filter((name) => existsSync(join(waiting, name, 'migration.sql')))
      .sort((a, b) => a.localeCompare(b))
    const list = `drizzle/\n${names.map((name) => `  ${name}`).join('\n')}`
    const gone = GIVEN.filter((name) => !names.includes(name))
    if (gone.length > 0) {
      return fail(
        'The earlier migrations are there',
        `${gone.join(', ')} is no longer in the drizzle folder. The library already ran it, so it has to stay.`,
        list
      )
    }
    const own = names.filter((name) => !GIVEN.includes(name))
    if (own.length === 0) {
      return fail(
        'There is a migration for the loans',
        'The drizzle folder holds the four migrations you were given and no new one. Describing a table is the first half: the change still has to be written down.',
        list
      )
    }
    const run = async (which) => {
      for (const name of which)
        await cp(join(waiting, name), join(folder, name), { recursive: true })
      return kit(t, dir, 'migrate')
    }
    const before = await run(GIVEN)
    if (!before.ok) {
      return fail(
        'The earlier migrations are as they were',
        'One of the four migrations you were given does not run any more. Did something in it change?',
        said(before.output)
      )
    }
    const loanColumns = () => inspect(dir, (db) => db.query('PRAGMA table_info("loans")'))
    if (loanColumns().length > 0) {
      return fail(
        'The earlier migrations are as they were',
        'One of the four migrations you were given makes the loans table now. The library already ran those, so it would never get the table. Put the change in a migration of its own.',
        list
      )
    }
    inspect(dir, (db) => {
      for (const row of [spade, jigsaw]) insert(db, 'tools', row)
      for (const row of [anya, bram]) insert(db, 'members', row)
    })
    const after = await run(own)
    if (!after.ok) {
      return fail(
        'Your migration runs on the library',
        `${own.join(', ')} does not run on a library with tools and members in it. Read what it says below.`,
        said(after.output)
      )
    }
    const columns = loanColumns()
    if (columns.length === 0) {
      return fail(
        'There is a table called loans',
        'All your migrations ran, and there is no table called loans. Look at the SQL of your last one.',
        list
      )
    }
    const made = columns
      .map((c) => `${c.name} ${c.type.toLowerCase()}${c.notnull ? ' NOT NULL' : ''}`)
      .join('\n')
    const shape = Object.keys(COLUMNS).map((name) => {
      const message = columnProblem(columns, name)
      return message
        ? {
            name: `The column ${name}`,
            passed: false,
            message,
            output: `The loans table:\n${made}`
          }
        : { name: `The column ${name}`, passed: true }
    })
    if (shape.some((r) => !r.passed)) return shape

    const good = loan(1, jigsaw.id, anya.id, '2026-02-03', '2026-02-10')
    const noTool = { ...good, toolId: 77 }
    const noMember = { ...good, memberId: 78 }
    const refusal = offer(dir, good)
    if (refusal !== undefined) {
      return [
        ...shape,
        ...fail(
          'A tool that is there can be lent to a member who is there',
          'The database refused a loan where everything is right. Follow each reference: which column of which table does it point at?',
          `A loan of tool ${jigsaw.id} to member ${anya.id}, who are both there\n${refusal}`
        )
      ]
    }
    // The same tool again after it came back, and nothing said about returnedOn.
    const { returnedOn, ...later } = loan(2, jigsaw.id, bram.id, '2026-02-12', '2026-02-19')
    const lentAgain = inspect(dir, (db) => {
      db.exec('BEGIN')
      try {
        insert(db, 'loans', { ...good, returnedOn: '2026-02-09' })
        insert(db, 'loans', later)
        return { back: db.query('SELECT returnedOn FROM loans WHERE id = 2')[0].returnedOn }
      } catch (error) {
        return { refusal: error.message }
      } finally {
        db.exec('ROLLBACK')
      }
    })
    if (lentAgain.refusal) {
      return [
        ...shape,
        ...fail(
          'A tool can be lent again',
          'The database refused the second loan of a tool that had come back. Over the years a tool has many loans, and so has a member. Which column says otherwise?',
          `Tool ${jigsaw.id}, lent, returned, and lent again\n${lentAgain.refusal}`
        )
      ]
    }
    if (lentAgain.back !== null) {
      return [
        ...shape,
        ...fail(
          'returnedOn is empty while the tool is out',
          'A new loan that says nothing about returnedOn should have nothing in it. The database fills something in.',
          `A new loan has returnedOn ${JSON.stringify(lentAgain.back)}`
        )
      ]
    }
    const refuses = (name, row, message, output) =>
      offer(dir, row) === undefined
        ? { name, passed: false, message, output: `${output}\nThe database accepted it.` }
        : { name, passed: true }
    const rules = [
      refuses(
        'A loan of a tool that is not there is refused',
        noTool,
        'The database wrote down a loan of a tool that does not exist. Nothing ties toolId to the tools table yet.',
        `A loan with toolId ${noTool.toolId}, in a library with the tools ${spade.id} and ${jigsaw.id}`
      ),
      refuses(
        'A loan to a member who is not there is refused',
        noMember,
        'The database wrote down a loan to a member who does not exist. Nothing ties memberId to the members table yet.',
        `A loan with memberId ${noMember.memberId}, in a library with the members ${anya.id} and ${bram.id}`
      )
    ]
    if (rules.some((r) => !r.passed)) return [...shape, ...rules]

    const had = await readdir(folder)
    const again = await kit(t, dir, 'generate', '--name', 'check')
    const extra = (await readdir(folder)).filter((name) => !had.includes(name))
    return [
      ...shape,
      ...rules,
      again.ok && extra.length === 0
        ? { name: 'The schema and the migrations say the same', passed: true }
        : {
            name: 'The schema and the migrations say the same',
            passed: false,
            message:
              'drizzle-kit still sees a difference between src/schema.ts and your migrations. Did the schema change after your last migration?',
            output: said(again.output)
          },
      await types(t, SCHEMA)
    ]
  },

  async 'tools-out'(t) {
    const openLoans = {
      tools: [spade, jigsaw, clamp, mallet],
      members: [anya, bram, cato],
      loans: [
        loan(3, spade.id, bram.id, '2026-02-01', '2026-03-20'),
        loan(5, clamp.id, bram.id, '2026-02-02', '2026-02-09', '2026-02-08'),
        loan(6, jigsaw.id, anya.id, '2026-02-04', '2026-02-11', '2026-02-20'),
        loan(8, jigsaw.id, bram.id, '2026-02-21', '2026-02-28'),
        loan(11, clamp.id, cato.id, '2026-02-22', '2026-03-05')
      ]
    }
    const expected = [
      { tool: 'Jigsaw', member: 'Bram Osei', dueOn: '2026-02-28' },
      { tool: 'Clamp', member: 'Cato Lind', dueOn: '2026-03-05' },
      { tool: 'Spade', member: 'Bram Osei', dueOn: '2026-03-20' }
    ]
    const sorted = (list) => [...list].sort((a, b) => a.dueOn.localeCompare(b.dueOn))
    const results = await judge(t, {
      sql: SQL,
      cases: [
        {
          name: 'Every tool that is out, with who has it',
          file: LOANS,
          fn: 'toolsOut',
          rows: openLoans,
          onError,
          ok: (value) => same(value, expected),
          hint: ({ value }) =>
            !Array.isArray(value)
              ? 'toolsOut should give back a list, one object per open loan.'
              : value.length > expected.length
                ? 'There are more lines than tools that are out. What is true of a loan while the tool is still away? And does each loan meet only its own tool and its own member?'
                : value.length < expected.length
                  ? 'A tool that is out is missing. Look at which loans you leave out, and what ties a loan to its tool and to its member.'
                  : value.some((row) => !same(Object.keys(row).sort(), ['dueOn', 'member', 'tool']))
                    ? 'Each line should have three keys, tool, member and dueOn, and nothing else. Look at what you select.'
                    : same(sorted(value), expected)
                      ? 'The right loans, in another order. Hedda wants the one that is due first at the top.'
                      : 'The lines do not say what the task asks for. tool and member are names, and each belongs to its own loan.'
        },
        {
          name: 'One question to the database, which picks and sorts',
          file: LOANS,
          fn: 'toolsOut',
          rows: openLoans,
          onError,
          ok: (value, res) =>
            reads(res).length === 1 &&
            /null/i.test(res.sql.join()) &&
            /order\s+by/i.test(res.sql.join()),
          output: (res) => `The SQL that was sent:\n${res.sql.join('\n\n')}`,
          hint: (res) =>
            reads(res).length > 1
              ? 'Your function asks the database more than once. The names can come along with the loans in one question.'
              : 'Your function fetches loans it does not need, or sorts them itself. Let the database pick the open loans and put them in order.'
        },
        {
          name: 'When everything is in, the list is empty',
          file: LOANS,
          fn: 'toolsOut',
          rows: {
            tools: [spade],
            members: [anya],
            loans: [loan(2, spade.id, anya.id, '2026-02-01', '2026-02-08', '2026-02-08')]
          },
          onError,
          ok: (value) => same(value, []),
          hint: 'The only loan in this library came back, so nobody has anything. The list should be empty.'
        }
      ]
    })
    return finish(t, results)
  },

  async 'loan-counts'(t) {
    const busy = {
      tools: [spade, jigsaw, clamp, mallet, tool(27, 'Anvil')],
      members: [anya, bram],
      loans: [
        loan(1, jigsaw.id, anya.id, '2026-02-01', '2026-02-08', '2026-02-05'),
        loan(2, spade.id, anya.id, '2026-02-01', '2026-02-08', '2026-02-07'),
        loan(3, jigsaw.id, bram.id, '2026-02-06', '2026-02-13', '2026-02-10'),
        loan(4, clamp.id, bram.id, '2026-02-09', '2026-02-16'),
        loan(5, jigsaw.id, bram.id, '2026-02-12', '2026-02-19')
      ]
    }
    const expected = [
      { tool: 'Jigsaw', times: 3 },
      { tool: 'Clamp', times: 1 },
      { tool: 'Spade', times: 1 },
      { tool: 'Anvil', times: 0 },
      { tool: 'Mallet', times: 0 }
    ]
    const byName = (list) => [...list].sort((a, b) => String(a.tool).localeCompare(String(b.tool)))
    const results = await judge(t, {
      sql: SQL,
      cases: [
        {
          name: 'Every tool with how often it was lent',
          file: LOANS,
          fn: 'loanCounts',
          rows: busy,
          onError,
          ok: (value) => same(value, expected),
          hint: ({ value }) => {
            if (!Array.isArray(value))
              return 'loanCounts should give back a list, one object per tool.'
            if (value.some((row) => !same(Object.keys(row).sort(), ['times', 'tool']))) {
              return 'Each line should have two keys, tool and times, and nothing else. Look at what you select.'
            }
            if (value.some((row) => typeof row.times !== 'number'))
              return 'times should be a number.'
            if (value.length === 1) {
              return 'All the tools ended up in one line. Counting makes one number of all the rows, until you say per what it should count.'
            }
            const times = (name) => value.find((row) => row.tool === name)?.times
            if (value.length < expected.length) {
              return times('Mallet') === undefined && times('Anvil') === undefined
                ? 'Two tools in this library were never lent, and they are missing. Which kind of join keeps a tool that has no loan?'
                : 'Not every tool is in the list. Look at what you group by.'
            }
            if (value.length > expected.length) {
              return 'There are more lines than tools. Every tool should be there once, however often it was lent.'
            }
            if (times('Mallet') !== 0) {
              return 'A tool nobody ever borrowed is said to be lent. Its line is there because the join kept it, with nothing from loans in it. What are you counting?'
            }
            return same(byName(value), byName(expected))
              ? 'The right numbers, in another order. The most lent tool comes first, and tools with the same number go by name.'
              : 'A number is wrong. Every loan of a tool counts, returned or not.'
          }
        },
        {
          name: 'Two tools with the same name are two lines',
          file: LOANS,
          fn: 'loanCounts',
          rows: {
            tools: [tool(6, 'Clamp'), tool(7, 'Clamp'), tool(8, 'Awl')],
            members: [anya],
            loans: [
              loan(1, 7, anya.id, '2026-02-01', '2026-02-08', '2026-02-05'),
              loan(2, 7, anya.id, '2026-02-06', '2026-02-13', '2026-02-10'),
              loan(3, 6, anya.id, '2026-02-06', '2026-02-13')
            ]
          },
          onError,
          ok: (value) =>
            same(value, [
              { tool: 'Clamp', times: 2 },
              { tool: 'Clamp', times: 1 },
              { tool: 'Awl', times: 0 }
            ]),
          hint: 'This library has two clamps, and each has loans of its own. What makes one tool different from another?'
        },
        {
          name: 'One question to the database, which counts and sorts',
          file: LOANS,
          fn: 'loanCounts',
          rows: busy,
          onError,
          ok: (value, res) =>
            reads(res).length === 1 &&
            /count|sum/i.test(res.sql.join()) &&
            /order\s+by/i.test(res.sql.join()),
          output: (res) => `The SQL that was sent:\n${res.sql.join('\n\n')}`,
          hint: (res) =>
            reads(res).length > 1
              ? 'Your function asks the database more than once. One question can bring back every tool with its number.'
              : 'Your function counts or sorts in JavaScript. Let the database do both, so the loans never leave it.'
        }
      ]
    })
    return finish(t, results)
  }
}
