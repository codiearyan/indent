// Copied into a check's sandbox as .grader/run.mjs and run from there. The learner's code opens the
// PostgreSQL of the sandbox as it does in the workspace; every case starts with fresh rows.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import pg from 'pg'
import { localDatabase } from 'prisma/local-database'

const plan = JSON.parse(readFileSync(process.argv[2], 'utf8'))

// Every statement the learner's code sends, whatever Prisma call made it.
let log = []
let own
const send = pg.Client.prototype.query
pg.Client.prototype.query = function (query, ...rest) {
  if (this !== own) {
    const sql =
      typeof query === 'string' ? query : (query?.text ?? query?._text ?? query?.cursor?.text)
    if (sql) log.push(sql)
  }
  return send.call(this, query, ...rest)
}

own = new pg.Client({ connectionString: await localDatabase() })
await own.connect()
const quote = (name) => `"${name.replaceAll('"', '""')}"`
const names = async () =>
  (
    await own.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY 1")
  ).rows.map((row) => row.tablename)

async function fill(rows) {
  const tables = await names()
  if (tables.length) {
    await own.query(`TRUNCATE ${tables.map(quote).join(', ')} RESTART IDENTITY CASCADE`)
  }
  await own.query("SET session_replication_role = 'replica'")
  for (const [table, list] of Object.entries(rows ?? {})) {
    for (const row of list) {
      const keys = Object.keys(row)
      await own.query(
        `INSERT INTO ${quote(table)} (${keys.map(quote).join(', ')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')})`,
        Object.values(row)
      )
    }
    if (list.some((row) => row.id !== undefined)) {
      await own.query(
        `SELECT setval(pg_get_serial_sequence($1, 'id'), (SELECT max(id) FROM ${quote(table)}))`,
        [quote(table)]
      )
    }
  }
  await own.query("SET session_replication_role = 'origin'")
}

async function dump() {
  const out = {}
  for (const table of await names()) {
    const { rows } = await own.query(`SELECT * FROM ${quote(table)} ORDER BY 1`)
    out[table] = rows
  }
  return out
}

async function failing(event, on) {
  if (!event) return
  const [, action, table] = /^(\w+) ON "?(\w+)"?$/.exec(event)
  if (!on) return own.query(`DROP TRIGGER IF EXISTS grader_stop ON ${quote(table)}`)
  await own.query(
    "CREATE OR REPLACE FUNCTION pg_temp.grader_stop() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'disk full'; END $$"
  )
  await own.query(
    `CREATE TRIGGER grader_stop BEFORE ${action} ON ${quote(table)} FOR EACH ROW EXECUTE FUNCTION pg_temp.grader_stop()`
  )
}

const problem = (e) => {
  const error = e instanceof Error ? e : new Error(String(e))
  return [
    `${error.name}: ${error.message}`,
    error.code && `code ${error.code}`,
    error.why,
    error.fix
  ]
    .filter(Boolean)
    .join('\n')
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
  try {
    await fill(one.rows)
  } catch (e) {
    results.push({ unready: e.message })
    continue
  }
  let result
  try {
    const mod = await import(pathToFileURL(join(process.cwd(), one.file)).href)
    const calls = one.calls ?? [one.args ?? []]
    if (typeof mod[one.fn] !== 'function') result = { missing: true }
    else {
      await failing(one.failOn, true)
      log = []
      // `calls` starts all of them at once, the way two people at two desks would.
      const values = await Promise.all(calls.map((args) => mod[one.fn](...args)))
      result = pack(one.calls ? values : values[0])
    }
  } catch (e) {
    result = { error: problem(e), state: e?.sqlState ?? e?.cause?.sqlState }
  }
  const sql = log
  await failing(one.failOn, false)
  results.push({ ...result, sql, tables: await dump() })
}
// A file, because the kit cuts what a child prints.
writeFileSync(`${process.argv[2]}.out`, JSON.stringify(results))
process.exit(0)
