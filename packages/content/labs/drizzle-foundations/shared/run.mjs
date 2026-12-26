// Copied into a check's sandbox as .grader/run.mjs and run from there. The learner's code opens
// library.db in the sandbox as it does in the workspace; every case starts with fresh rows.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync, StatementSync } from 'node:sqlite'
import { pathToFileURL } from 'node:url'

const plan = JSON.parse(readFileSync(process.argv[2], 'utf8'))

const own = new DatabaseSync('library.db', { timeout: 2000 })
own.exec('PRAGMA foreign_keys = OFF')
const tables = () =>
  own
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all()
    .map((row) => row.name)
    .filter((name) => !name.startsWith('__') && !name.startsWith('sqlite_'))

function fill(rows) {
  for (const table of tables()) own.exec(`DELETE FROM "${table}"`)
  for (const [table, list] of Object.entries(rows ?? {})) {
    for (const row of list) {
      const keys = Object.keys(row)
      own
        .prepare(
          `INSERT INTO "${table}" (${keys.map((k) => `"${k}"`).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`
        )
        .run(...Object.values(row).map((v) => (typeof v === 'boolean' ? Number(v) : v)))
    }
  }
}

const dump = () =>
  Object.fromEntries(
    tables().map((table) => [
      table,
      own
        .prepare(`SELECT * FROM "${table}"`)
        .all()
        .map((r) => ({ ...r }))
    ])
  )

// Every statement the learner's code runs, whatever Drizzle call made it. Counted when it runs, not
// when it is prepared, because one prepared statement can run many times.
let log = []
const ours = new WeakSet([own])
const { prepare, exec } = DatabaseSync.prototype
DatabaseSync.prototype.prepare = function (...args) {
  const statement = prepare.apply(this, args)
  if (ours.has(this)) ours.add(statement)
  return statement
}
DatabaseSync.prototype.exec = function (sql) {
  if (!ours.has(this)) log.push(String(sql))
  return exec.call(this, sql)
}
for (const method of ['run', 'get', 'all', 'iterate']) {
  const original = StatementSync.prototype[method]
  StatementSync.prototype[method] = function (...params) {
    if (!ours.has(this)) log.push(this.sourceSQL)
    return original.apply(this, params)
  }
}

const problem = (e) => {
  const error = e instanceof Error ? e : new Error(String(e))
  const cause = error.cause instanceof Error ? `\n${error.cause.message}` : ''
  return `${error.name}: ${error.message}${cause}`
}
// JSON has no undefined, and a check has to tell it from null.
const pack = (value) =>
  value === undefined
    ? { kind: 'undefined' }
    : { kind: 'value', value: JSON.parse(JSON.stringify(value) ?? 'null') }

// A query nobody waited for may fail after its case; the other cases should still run.
process.on('unhandledRejection', () => {})

const results = []
for (const one of plan.cases) {
  fill(one.rows)
  log = []
  let result
  try {
    const mod = await import(pathToFileURL(join(process.cwd(), one.file)).href)
    if (typeof mod[one.fn] !== 'function') result = { missing: true }
    else {
      if (one.failOn) {
        own.exec(
          `CREATE TRIGGER grader_stop BEFORE ${one.failOn} BEGIN SELECT RAISE(ABORT, 'disk full'); END`
        )
      }
      log = []
      result = pack(await mod[one.fn](...(one.args ?? [])))
    }
  } catch (e) {
    result = { error: problem(e) }
  }
  own.exec('DROP TRIGGER IF EXISTS grader_stop')
  results.push({ ...result, sql: log, tables: dump() })
}
// A file, because the kit cuts what a child prints.
writeFileSync(`${process.argv[2]}.out`, JSON.stringify(results))
process.exit(0)
