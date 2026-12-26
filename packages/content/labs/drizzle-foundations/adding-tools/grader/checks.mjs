import { copyFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fail, inspect, judge, kit, same, sandbox, show, types } from '../../shared/checks-lib.mjs'

const SCHEMA = 'src/schema.ts'
const TOOLS = 'src/tools.ts'

// The table Task 1 asks for, made here so the later tasks run on it.
const SQL = `CREATE TABLE tools (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, depositPence INTEGER NOT NULL,
  working INTEGER NOT NULL DEFAULT 1, note TEXT, addedOn TEXT NOT NULL
)`

const COLUMNS = ['working', 'note', 'addedOn']
const TYPE = { working: 'INTEGER', note: 'TEXT', addedOn: 'TEXT' }
const WORDS = {
  TEXT: 'text',
  INTEGER: 'an integer column, as SQLite has no column for true and false'
}

// Today by UTC or by the clock on the wall, and yesterday's for a check that runs at midnight.
const isToday = (day) =>
  [0, 60_000].some((ago) => {
    const at = new Date(Date.now() - ago)
    const local = new Date(at.getTime() - at.getTimezoneOffset() * 60_000)
    return [at, local].some((d) => d.toISOString().slice(0, 10) === day)
  })

const asTool = (row) => row && { ...row, working: row.working === 1 }
const stored = (res, name) => asTool(res.tables.tools.find((row) => row.name === name))

const early = {
  id: 40,
  name: 'Tile cutter',
  kind: 'hand',
  depositPence: 1800,
  working: true,
  note: null,
  addedOn: '2026-01-09'
}
const wrench = { name: 'Pipe wrench', kind: 'hand', depositPence: 1250 }
const strimmer = {
  name: 'Strimmer',
  kind: 'garden',
  depositPence: 2650,
  working: false,
  note: 'Line runs out',
  addedOn: '2026-02-03'
}

const unfinished = (error) =>
  /no such column|has no column|NOT NULL constraint failed: tools\.(working|addedOn)/.test(error)
    ? 'The table did not get everything it needs from your code. A new tool may leave out working, note and addedOn when Task 1 is done, so finish that first.'
    : undefined

function columnResults(columns, drizzleSaid) {
  const made = columns
    .map(
      (c) =>
        `${c.name} ${c.type}${c.notnull ? ' NOT NULL' : ''}${c.dflt_value === null ? '' : ` DEFAULT ${c.dflt_value}`}`
    )
    .join('\n')
  return COLUMNS.map((name) => {
    const column = columns.find((c) => c.name === name)
    const near = columns.find((c) => c.name.toLowerCase().replace(/_/g, '') === name.toLowerCase())
    const message = !column
      ? near
        ? `The table has a column called ${near.name}. The rest of the code calls it ${name}, letter for letter.`
        : `The table has no column called ${name} yet.`
      : column.type.toUpperCase() !== TYPE[name]
        ? `${name} should be ${WORDS[TYPE[name]]}. Look at which column function made it.`
        : name === 'note' && column.notnull
          ? 'The database would refuse a tool without a note, and most tools have nothing written on them.'
          : name !== 'note' && !column.notnull
            ? `The database would accept a tool with an empty ${name}. The task says it is never empty.`
            : name === 'addedOn' && /^['"]\d{4}-\d\d-\d\d/.test(column.dflt_value ?? '')
              ? 'The table was made with one fixed day in it, the day it was made. Look at DEFAULT below. The day has to be worked out again for every tool that is added.'
              : undefined
    return {
      name: `The column ${name}`,
      passed: message === undefined,
      message,
      output: message && `The table drizzle-kit made:\n${made || drizzleSaid}`
    }
  })
}

/** A card typed straight into the database, by something that knows nothing of schema.ts. */
function withoutDrizzle(dir) {
  const name = 'The database itself knows that a new tool works'
  const sql = `INSERT INTO tools (name, kind, depositPence, addedOn)\nVALUES ('Pipe wrench', 'hand', 1250, '2026-02-03')`
  let got
  try {
    got = inspect(dir, (db) => {
      db.exec(sql)
      return `working: ${db.query('SELECT working FROM tools')[0].working}`
    })
  } catch (e) {
    got = e.message
  }
  return {
    name,
    passed: got === 'working: 1',
    message:
      got === 'working: 1'
        ? undefined
        : 'This card was put in with plain SQL, without Drizzle, and nobody said whether the tool works. The table should fill in that it does.',
    output: got === 'working: 1' ? undefined : `${sql}\n${got}`
  }
}

export const checks = {
  async 'card-columns'(t) {
    const dir = await sandbox(t)
    const pushed = await kit(t, dir, 'push')
    if (!pushed.ok) {
      return fail(
        'drizzle-kit makes the table',
        'drizzle-kit could not make the table from src/schema.ts. Read what it says below.',
        pushed.output
      )
    }
    const columns = columnResults(
      inspect(dir, (db) => db.query('PRAGMA table_info("tools")')),
      pushed.output
    )
    if (columns.some((r) => !r.passed)) return columns

    const plain = withoutDrizzle(dir)
    await copyFile(t.chapterPath('grader/insert.mjs'), join(dir, '.grader', 'insert.mjs'))
    const file = '.grader/insert.mjs'
    const added = await judge(t, {
      dir,
      cases: [
        {
          name: 'A tool with only a name, a kind and a deposit gets the rest',
          file,
          fn: 'insert',
          args: [wrench],
          onError: (error) =>
            /NOT NULL constraint failed: tools\.addedOn/.test(error)
              ? 'A tool was added and nobody said on which day. Your column should fill in the day by itself.'
              : undefined,
          ok: ([row]) => row.working === true && row.note === null && isToday(row.addedOn),
          hint: ({ value: [row] = [] }) =>
            typeof row?.working !== 'boolean'
              ? 'working should come back as true or false, and it came back as something else. The lesson shows how an integer column does that.'
              : row.working !== true
                ? 'Nobody said this tool is broken, so working should be true.'
                : row.note !== null
                  ? 'Nobody wrote a note, so note should be null and not a text.'
                  : /^\d{4}-\d\d-\d\d./.test(row.addedOn)
                    ? 'addedOn holds more than the day. It should look like the day in the task, year, month and day and nothing after it.'
                    : 'addedOn should be the day of today, written like the day in the task.'
        },
        {
          name: 'What the card does say is kept',
          file,
          fn: 'insert',
          args: [strimmer],
          ok: ([row]) => same({ ...strimmer, id: row.id }, row),
          hint: 'This tool came with its own values for working, note and addedOn. They should be in the row as they were given.'
        }
      ]
    })
    const results = [...columns, plain, ...added]
    if (results.some((r) => !r.passed)) return results
    return [
      ...results,
      await types(t, SCHEMA, {
        'src/columns.check.ts': {
          source: 'grader/types/columns.check.ts',
          message:
            'In Tool, working should be a boolean, note a text or null, and addedOn a text. Compare how each column is described with the lesson.'
        }
      })
    ]
  },

  async 'add-tool'(t) {
    const hint = (name) => (res) => {
      const { value, kind } = res
      const row = stored(res, name)
      if (!row)
        return 'The tool is not in the table. A query is only sent when something awaits it.'
      if (Array.isArray(value))
        return 'A list came back. addTool adds one tool, so it should give back that tool itself.'
      if (kind === 'undefined' || value === null)
        return 'The tool is in the table, but addTool gave nothing back.'
      if (Object.hasOwn(value, 'changes')) {
        return "This is SQLite's report about the insert, not the row. Look at how an insert can hand back the row it made."
      }
      return Object.keys(row).some((key) => !Object.hasOwn(value, key))
        ? 'Some columns are missing from what came back. It should be the whole row, with its id and all that the table filled in.'
        : 'What came back is not the row that is in the table. Take it from the database instead of putting it together.'
    }
    const results = await judge(t, {
      sql: SQL,
      cases: [
        {
          name: 'A short card comes back as a whole row',
          file: TOOLS,
          fn: 'addTool',
          args: [wrench],
          rows: { tools: [early] },
          onError: unfinished,
          ok: (value, res) =>
            same(value, stored(res, wrench.name)) &&
            same(value, { id: 41, ...wrench, working: true, note: null, addedOn: value.addedOn }) &&
            isToday(value.addedOn) &&
            res.tables.tools.length === 2,
          hint: hint(wrench.name)
        },
        {
          name: 'A card with everything on it is kept as it is',
          file: TOOLS,
          fn: 'addTool',
          args: [{ id: 17, ...strimmer }],
          rows: { tools: [early] },
          onError: unfinished,
          ok: (value, res) =>
            same(value, { id: 17, ...strimmer }) && same(value, stored(res, strimmer.name)),
          hint: hint(strimmer.name)
        }
      ]
    })
    if (results.some((r) => !r.passed)) return results
    return [
      ...results,
      await types(t, TOOLS, {
        'src/new-tool.check.ts': {
          source: 'grader/types/new-tool.check.ts',
          message:
            'NewTool in src/schema.ts is not the type of a tool to add. It should need a name, a kind and a deposit, allow the rest to be left out, and refuse a kind that is not there. The table can give you that type.'
        }
      })
    ]
  },

  async 'add-tools'(t) {
    const inserts = (res) => res.sql.filter((sql) => /insert\s+into/i.test(sql))
    const sent = (res) => `${show(res)}\nINSERT statements sent: ${inserts(res).length}`
    const list = [wrench, strimmer, { name: 'Post digger', kind: 'garden', depositPence: 3100 }]
    const full = (name, args) => ({
      name,
      file: TOOLS,
      fn: 'addTools',
      args: [args],
      rows: { tools: [early] },
      onError: unfinished,
      output: sent,
      ok: (value, res) =>
        value === args.length &&
        inserts(res).length === 1 &&
        res.tables.tools.length === args.length + 1 &&
        args.every((tool) => {
          const row = stored(res, tool.name)
          return Object.entries(tool).every(([key, v]) => same(row[key], v))
        }),
      hint: (res) => {
        const added = res.tables.tools.length - 1
        return added === 0
          ? 'None of the tools are in the table. A query is only sent when something awaits it.'
          : added !== args.length
            ? 'The table did not grow by as many tools as the list holds. Every tool of the list goes in once.'
            : inserts(res).length !== 1
              ? 'All the tools are in, but each one took a trip to the database of its own. One INSERT can carry the whole list.'
              : 'The tools are in the table with one INSERT. Now look at what the function gives back: it should be how many went in, as a number.'
      }
    })
    const results = await judge(t, {
      sql: SQL,
      cases: [
        full('A list goes in with one INSERT', list),
        full('A list of one works the same', [strimmer]),
        {
          name: 'An empty list adds nothing and asks nothing',
          file: TOOLS,
          fn: 'addTools',
          args: [[]],
          rows: { tools: [early] },
          onError: (error) =>
            /at least one value/.test(error)
              ? 'An empty box is no mistake, but your function threw an error for it. Read below what Drizzle says about a list with nothing in it.'
              : unfinished(error),
          output: (res) => `${show(res)}\nStatements sent: ${res.sql.length}`,
          ok: (value, res) => value === 0 && res.sql.length === 0 && res.tables.tools.length === 1,
          hint: (res) =>
            res.sql.length > 0
              ? 'With nothing to add there is no question for the database, and your function still sent it something.'
              : 'For an empty list the function should say how many tools went in, as a number.'
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, TOOLS)] : results
  }
}
