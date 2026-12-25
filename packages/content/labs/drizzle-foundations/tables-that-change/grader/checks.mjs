import { cp, mkdir, readdir, rename } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fail, inspect, kit, same, sandbox, types } from '../../shared/checks-lib.mjs'

const SCHEMA = 'src/schema.ts'

const tool = (id, name, kind, more) => ({
  id,
  name,
  kind,
  depositPence: 1240,
  working: 1,
  note: null,
  addedOn: '2026-03-14',
  ...more
})
const rake = tool(4, 'Leaf rake', 'garden')
const sander = tool(9, 'Disc sander', 'power', { working: 0, note: 'Belt torn' })
const chisel = tool(17, 'Chisel set', 'hand', { depositPence: 905 })
const mower = tool(23, 'Push mower', 'garden')
const router = tool(31, 'Router', 'power')
const spade = tool(40, 'Spade', 'garden', { addedOn: '2026-04-01' })

/** A copy of the workspace whose migrations wait outside drizzle/, so the check can run them one by one. */
async function rehearsal(t) {
  const dir = await sandbox(t)
  const waiting = join(dir, '.grader', 'migrations')
  const folder = join(dir, 'drizzle')
  if (existsSync(folder)) await rename(folder, waiting)
  else await mkdir(waiting)
  await mkdir(folder)
  const names = (await readdir(waiting))
    .filter((name) => existsSync(join(waiting, name, 'migration.sql')))
    .sort((a, b) => a.localeCompare(b))
  return {
    dir,
    names,
    async run(list) {
      for (const name of list) {
        await cp(join(waiting, name), join(folder, name), { recursive: true })
      }
      return kit(t, dir, 'migrate')
    }
  }
}

const add = (dir, rows) =>
  inspect(dir, (db) => {
    for (const row of rows) {
      const keys = Object.keys(row)
      const values = Object.values(row).map((v) =>
        v === null ? 'NULL' : typeof v === 'number' ? v : `'${v}'`
      )
      db.exec(`INSERT INTO tools (${keys.join(', ')}) VALUES (${values.join(', ')})`)
    }
  })
const columns = (dir) => inspect(dir, (db) => db.query('PRAGMA table_info("tools")'))
const rowsOf = (dir) => inspect(dir, (db) => db.query('SELECT * FROM tools ORDER BY id'))
const has = (dir, name) => columns(dir).some((c) => c.name === name)
const described = (dir) =>
  columns(dir)
    .map((c) =>
      [
        c.name,
        c.type.toLowerCase(),
        c.notnull && 'NOT NULL',
        c.dflt_value && `DEFAULT ${c.dflt_value}`
      ]
        .filter(Boolean)
        .join(' ')
    )
    .join('\n')
// drizzle-kit opens with where it reads its config and closes an error with the library's own stack.
const said = (output) =>
  output
    .split('\n')
    .filter((line) => !/^(No config path|Reading config|Using ')|^\s+at |^\s*$/.test(line))
    .join('\n')
const places = (rows) =>
  rows.map((row) => `${row.name} (${row.kind}): ${row.shelf}`).join('\n') || '(no tools)'
const lines = (rows) => rows.map((row) => JSON.stringify(row)).join('\n') || '(no rows)'

/** What drizzle-kit would still write for the schema: nothing when the migrations say the same. */
async function leftOver(t, dir) {
  const folder = join(dir, 'drizzle')
  const before = await readdir(folder)
  const { ok, output } = await kit(t, dir, 'generate', '--name', 'check')
  const fresh = (await readdir(folder)).filter((name) => !before.includes(name))
  return ok && fresh.length === 0 ? undefined : said(output)
}

// A wrong column is easy to put right in schema.ts and then forgotten in the migration.
const DRAFT = (name) =>
  ` This is about what ${name} does. Nobody else has run it yet, so it is only a draft: once src/schema.ts is right, make it again as the lesson says.`

const NONE = fail(
  'There is a migration',
  'There is no migration in the drizzle folder yet. drizzle-kit writes one there when you ask it to; push does not. Look at what the folder holds after your command.',
  'drizzle/ is empty'
)

const brokenMigration = (name, output) =>
  fail(
    `${name} runs`,
    /contains no statements/.test(output)
      ? `A part of ${name} has no SQL in it. Everything after -- on a line is a comment, and each side of a statement-breakpoint needs a statement.`
      : /NOT NULL column with default value NULL/.test(output)
        ? `${name} fails on a library that has tools in it. The tools that are already there have no shelf, and the column refuses that. What should the database write down for them?`
        : `${name} fails on a library that has tools in it. Read what the database says below.`,
    said(output)
  )

/** Runs the first migration, adds the rows, then goes on until tools have a shelf. */
async function untilShelf(t, rows) {
  const { dir, names, run } = await rehearsal(t)
  if (names.length === 0) return { problem: NONE }
  const first = await run(names.slice(0, 1))
  if (!first.ok) return { problem: brokenMigration(names[0], first.output) }
  const table = columns(dir)
  if (table.length === 0) {
    return {
      problem: fail(
        'The first migration makes the tools table',
        `${names[0]} makes no table called tools. Finish Task 1 first.`,
        said(first.output)
      )
    }
  }
  if (has(dir, 'shelf')) {
    return {
      problem: fail(
        'The first migration is as it was',
        'The first migration already makes the shelf. A library that ran it before would never get the column, because a migration runs only once. Give the shelf a migration of its own.',
        `The tools table after ${names[0]}:\n${described(dir)}`
      )
    }
  }
  add(dir, rows)
  let done = 1
  while (done < names.length && !has(dir, 'shelf')) {
    const next = await run([names[done]])
    if (!next.ok) return { problem: brokenMigration(names[done], next.output) }
    done += 1
  }
  return { dir, names, run, done, shelf: has(dir, 'shelf') }
}

export const checks = {
  async 'first-migration'(t) {
    const { dir, names, run } = await rehearsal(t)
    if (names.length === 0) return NONE
    const ran = await run(names.slice(0, 1))
    if (!ran.ok) {
      return fail(
        'The migration runs on an empty database',
        /contains no statements/.test(ran.output)
          ? `${names[0]} has no SQL in it. For this task drizzle-kit writes the SQL itself, from the table in src/schema.ts.`
          : `drizzle-kit could not run ${names[0]} on an empty database. Read what it says below.`,
        said(ran.output)
      )
    }
    if (columns(dir).length === 0) {
      return fail(
        'It makes the tools table',
        `${names[0]} ran, and there is still no table called tools. drizzle-kit writes the SQL for you when it compares src/schema.ts with your migrations.`,
        said(ran.output)
      )
    }
    if (has(dir, 'shelf')) {
      return fail(
        'It makes the table as it is today',
        'The first migration already has a shelf in it. It should hold the table as it is before anything changes: the shelf comes in Task 2, in a migration of its own.',
        `The tools table after ${names[0]}:\n${described(dir)}`
      )
    }
    // The schema as it was when this migration was due, so later tasks do not disturb this one.
    await cp(t.chapterPath('starter/src/schema.ts'), join(dir, SCHEMA))
    const extra = await leftOver(t, dir)
    const made = described(dir)
    const missing = Object.keys(rake).filter((name) => !has(dir, name))
    return [
      {
        name: 'An empty database gets the whole tools table',
        passed: missing.length === 0,
        message: `The table this migration makes is not the one the starter describes: ${missing.join(', ')} is missing. Make it from the table as it was given, before anything changes.`,
        output: `The tools table after ${names[0]}:\n${made}`
      },
      {
        name: 'drizzle-kit finds nothing left to do',
        passed: extra === undefined,
        message:
          'After this migration drizzle-kit still sees a difference with the table you were given. Each migration folder holds two files, and drizzle-kit compares with the snapshot in it. Let drizzle-kit make the folder, and keep both files.',
        output: extra
      }
    ].map((r) => (r.passed ? { name: r.name, passed: true } : r))
  },

  async shelf(t) {
    const before = [rake, sander, chisel]
    const { problem, dir, names, done, shelf } = await untilShelf(t, before)
    if (problem) return problem
    if (!shelf) {
      return fail(
        'A migration adds the shelf',
        names.length === 1
          ? 'Your first migration is the only one, so a library that is in use never gets a shelf. Describe the column in src/schema.ts, then have drizzle-kit write the change down.'
          : 'All your migrations ran, and the tools have no column called shelf. Look at the name in src/schema.ts, letter for letter, and at the SQL of your last migration.',
        `The tools table after ${names.at(-1)}:\n${described(dir)}`
      )
    }
    const name = names[done - 1]
    const after = rowsOf(dir)
    const kept = after.map(({ shelf: _, ...row }) => row)
    if (after.length < before.length) {
      return fail(
        'Every tool is still there',
        `The library had ${before.length} tools before ${name} and ${after.length} after it. The change has to keep the rows.`,
        `After ${name}:\n${places(after)}`
      )
    }
    const column = columns(dir).find((c) => c.name === 'shelf')
    const table = `The tools table after ${name}:\n${described(dir)}`
    let plain
    try {
      add(dir, [mower])
      plain = rowsOf(dir).find((row) => row.id === mower.id)?.shelf
    } catch (error) {
      plain = error
    }
    const results = [
      {
        name: 'Every tool is still there, as it was',
        passed: same(kept, before),
        message: `The tools are still there, but ${name} changed more about them than their shelf.`,
        output: `Before:\n${lines(before)}\nAfter:\n${lines(after)}`
      },
      {
        name: 'The tools from before have a shelf',
        passed: after.every((row) => row.shelf === 'unsorted'),
        message:
          'The task says which word the tools that are already there get, letter for letter. Look at what the database wrote down for them.' +
          DRAFT(name),
        output: `After ${name}:\n${places(after)}`
      },
      {
        name: 'A shelf is never empty',
        passed: column.notnull === 1,
        message:
          'The database would accept a tool with no shelf at all. The column should not allow that.' +
          DRAFT(name),
        output: table
      },
      {
        name: 'A new tool without a shelf gets one too',
        passed: plain === 'unsorted',
        message:
          'A tool that is added without a shelf should get the same word as the old ones, from the database.',
        output: plain instanceof Error ? plain.message : table
      }
    ].map((r) => (r.passed ? { name: r.name, passed: true } : r))
    if (results.some((r) => !r.passed)) return results
    const rest = names.slice(done)
    // Only the snapshots of the later migrations matter here; Task 3 judges their SQL.
    for (const later of rest) {
      await cp(join(dir, '.grader', 'migrations', later), join(dir, 'drizzle', later), {
        recursive: true
      })
    }
    const extra = await leftOver(t, dir)
    return [
      ...results,
      extra === undefined
        ? { name: 'The schema and the migrations say the same', passed: true }
        : {
            name: 'The schema and the migrations say the same',
            passed: false,
            message:
              'drizzle-kit still sees a difference between src/schema.ts and your migrations. Either the schema changed after the last migration, or the SQL was written without the schema.',
            output: extra
          },
      await types(t, SCHEMA)
    ]
  },

  async 'fill-shelves'(t) {
    const { problem, dir, names, run, done, shelf } = await untilShelf(t, [rake, sander, chisel])
    if (problem) return problem
    if (!shelf) {
      return fail(
        'The tools have a shelf',
        'None of your migrations gives the tools a column called shelf. Finish Task 2 first.',
        `The tools table after ${names.at(-1)}:\n${described(dir)}`
      )
    }
    if (rowsOf(dir).some((row) => row.shelf === 'G' || row.shelf === 'P')) {
      return fail(
        'The new shelves come in a migration of their own',
        `${names[done - 1]} adds the column and moves the tools as well. Larkrise already ran that one, so it will not run again. Leave it as it was and write the move in a new migration.`,
        `After ${names[done - 1]}:\n${places(rowsOf(dir))}`
      )
    }
    if (done === names.length) {
      return fail(
        'There is a migration after the shelf',
        `${names[done - 1]} is your last migration, and it only adds the column. The move to the shelves needs one more.`,
        `drizzle/\n${names.map((name) => `  ${name}`).join('\n')}`
      )
    }
    const placed = [
      { ...mower, shelf: 'H' },
      { ...router, shelf: 'B' },
      { ...spade, shelf: 'P' }
    ]
    add(dir, placed)
    const start = rowsOf(dir)
    const last = await run(names.slice(done))
    if (!last.ok) return brokenMigration(names.slice(done).join(', '), last.output)
    const after = rowsOf(dir)
    const at = (row) => after.find((r) => r.id === row.id)?.shelf
    const [garden, power] = [at(rake) === 'G', at(sander) === 'P']
    const half = garden !== power
    const halfHint =
      'One of the two kinds moved and the other did not. If your file holds more than one statement, look at how a migration tells where one ends.'
    const output = `Before:\n${places(start)}\n\nAfter:\n${places(after)}`
    const results = [
      {
        name: 'A garden tool without a place moves',
        passed: garden,
        message:
          half && at(rake) === 'unsorted'
            ? halfHint
            : 'A garden tool that was still unsorted is not on the shelf from the task. Look at the kind you ask for and the letter you write.'
      },
      {
        name: 'A power tool without a place moves',
        passed: power,
        message:
          half && at(sander) === 'unsorted'
            ? halfHint
            : 'A power tool that was still unsorted is not on the shelf from the task. Look at the kind you ask for and the letter you write.'
      },
      {
        name: 'Hand tools stay where they are',
        passed: at(chisel) === 'unsorted',
        message: 'Marek said nothing about hand tools, and one of them moved.'
      },
      {
        name: 'A tool somebody already put away stays there',
        passed: placed.every((row) => at(row) === row.shelf),
        message:
          'Some tools had a shelf before this migration, and it moved them. Which tools does the task let you touch?'
      },
      {
        name: 'Nothing else about the tools changes',
        passed: same(
          after.map(({ shelf: _, ...row }) => row),
          start.map(({ shelf: _, ...row }) => row)
        ),
        message: 'This migration should only write in the column shelf. Compare the rows below.',
        output: `Before:\n${lines(start)}\n\nAfter:\n${lines(after)}`
      }
    ]
    return results.map((r) => (r.passed ? { name: r.name, passed: true } : { output, ...r }))
  }
}
