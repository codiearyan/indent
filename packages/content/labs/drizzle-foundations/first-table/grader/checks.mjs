import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fail, inspect, judge, kit, same, sandbox, types } from '../../shared/checks-lib.mjs'

const SCHEMA = 'src/schema.ts'
const TOOLS = 'src/tools.ts'

// The table Task 1 asks for, made here so the later tasks never depend on it.
const SQL = `CREATE TABLE tools (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, depositPence INTEGER NOT NULL
)`

const sander = { id: 7, name: 'Belt sander', kind: 'power', depositPence: 3650 }
const rake = { id: 12, name: 'Leaf rake', kind: 'garden', depositPence: 805 }
const chisel = { id: 31, name: 'Chisel set', kind: 'hand', depositPence: 1490 }

const TYPE = { name: 'TEXT', kind: 'TEXT', depositPence: 'INTEGER' }
const WORDS = { TEXT: 'text', INTEGER: 'a whole number' }

/** Whether `Tool` grows with the table: a hand-written copy is right today and wrong tomorrow. */
async function typeFollows(t) {
  const dir = await t.sandbox({
    'src/follows.check.ts': t.chapterPath('grader/types/follows.check.ts')
  })
  const file = join(dir, SCHEMA)
  const source = await readFile(file, 'utf8')
  const grown = source.replace(
    /sqliteTable\(\s*(['"`])tools\1\s*,\s*\{/,
    '$& graderColumn: integer(),'
  )
  await writeFile(file, grown)
  const { output } = await t.typecheck(dir, ['src/follows.check.ts'])
  const passed = grown === source || !output.includes('follows.check.ts')
  return {
    name: 'Tool follows the table',
    passed,
    message: passed
      ? undefined
      : 'Tool is right today, but it does not come from the table. The check gave the table one more column, and Tool knew nothing about it.'
  }
}

export const checks = {
  async 'tools-table'(t) {
    const dir = await sandbox(t)
    const pushed = await kit(t, dir, 'push')
    if (!pushed.ok) {
      return fail(
        'drizzle-kit makes the table',
        'drizzle-kit could not make the table from src/schema.ts. Read what it says below.',
        pushed.output
      )
    }
    const columns = inspect(dir, (db) => db.query('PRAGMA table_info("tools")'))
    if (columns.length === 0) {
      return fail(
        'There is a table called tools',
        'drizzle-kit made no table called tools. The first argument of sqliteTable is its name, and drizzle-kit only sees tables that are exported.',
        pushed.output
      )
    }
    const made = columns.map((c) => `${c.name} ${c.type}${c.notnull ? ' NOT NULL' : ''}`).join('\n')
    const results = Object.entries(TYPE).map(([name, type]) => {
      const column = columns.find((c) => c.name === name)
      const near = columns.find(
        (c) => c.name.toLowerCase().replace(/_/g, '') === name.toLowerCase()
      )
      const message = !column
        ? near
          ? `The table has a column called ${near.name}. The rest of the code calls it ${name}, letter for letter.`
          : `The table has no column called ${name} yet.`
        : !column.type.toUpperCase().startsWith(type)
          ? `${name} should hold ${WORDS[type]}. Look at which column function made it.`
          : !column.notnull
            ? `The database would accept a tool without a ${name}. A card always has one, so the column should not allow that.`
            : column.dflt_value !== null
              ? `The database would take a tool without a ${name} and make one up. A card without it should be refused.`
              : undefined
      return {
        name: `The column ${name}`,
        passed: message === undefined,
        message,
        output: message && `The table drizzle-kit made:\n${made}`
      }
    })
    if (results.some((r) => !r.passed)) return results
    return [
      ...results,
      await types(t, SCHEMA, {
        'src/kinds.check.ts': {
          source: 'grader/types/kinds.check.ts',
          message:
            'kind should only accept the three kinds of the task, each spelled as it is there.'
        }
      })
    ]
  },

  async 'all-tools'(t) {
    const results = await judge(t, {
      sql: SQL,
      cases: [
        {
          name: 'Every tool comes back, with all its columns',
          file: TOOLS,
          fn: 'allTools',
          rows: { tools: [sander, rake, chisel] },
          ok: (value) =>
            same(
              [...value].sort((a, b) => a.id - b.id),
              [sander, rake, chisel]
            ),
          hint: ({ value }) =>
            !Array.isArray(value)
              ? 'allTools should give back a list with one object per tool. Look at what your function returns.'
              : value.length !== 3
                ? 'The table of this check has three tools, and the list has another number of them.'
                : 'Each tool should come with every column of the table. Is Task 1 finished?'
        },
        {
          name: 'A library with no tools gives an empty list',
          file: TOOLS,
          fn: 'allTools',
          rows: {},
          ok: (value, res) => same(value, []) && res.sql.length > 0,
          hint: 'With no rows in the table, the list should be empty. It should come from the database, not from the cards.'
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, TOOLS)] : results
  },

  async 'tool-type'(t) {
    const label = (tool, expected, hint) => ({
      name: `The label of ${tool.name}`,
      file: TOOLS,
      fn: 'shelfLabel',
      args: [tool],
      ok: (value) => value === expected,
      hint
    })
    const results = await judge(t, {
      sql: SQL,
      cases: [
        label(
          sander,
          'Belt sander (power), deposit £36.50',
          'Compare it with the example in the task, sign by sign. The deposit is kept in pence and shown in pounds, always with two digits after the point.'
        ),
        label(
          rake,
          'Leaf rake (garden), deposit £8.05',
          'This deposit is less than ten pounds and has a zero in its pence. Follow the number from pence to text.'
        )
      ]
    })
    if (results.some((r) => !r.passed)) return results
    const [typed, follows] = await Promise.all([
      types(t, TOOLS, {
        'src/tool.check.ts': {
          source: 'grader/types/tool.check.ts',
          message:
            'Tool should be exactly what a row of the tools table is: the same fields, the same types, and nothing missing. Take it from the table instead of writing it out, and finish Task 1 first.'
        }
      }),
      typeFollows(t)
    ])
    return typed.passed ? [...results, typed, follows] : [...results, typed]
  }
}
