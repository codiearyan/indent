// Copied into a check's sandbox as .grader/api.mjs and run from there. Starts the learner's API on a
// free port and sends it the requests of each case, on rows of the check's own. It writes what came
// back to a file, because the kit cuts long output.
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { format } from 'node:util'
import pg from 'pg'
import { localDatabase } from 'prisma/local-database'

const [plan, answer] = process.argv.slice(2)
const cases = JSON.parse(readFileSync(plan, 'utf8'))
const finish = (result) => {
  writeFileSync(answer, JSON.stringify(result))
  process.exit(0)
}
const describe = (error) => (error instanceof Error ? `${error.name}: ${error.message}` : String(error))
const here = pathToFileURL(process.cwd()).href
const readable = (text) =>
  text
    .split('\n')
    .filter((row) => !/^\s+at .*(node_modules|node:)/.test(row))
    .join('\n')
    .replaceAll(here, '.')
    .slice(0, 400)

let logged = []
let stray
for (const kind of ['log', 'info', 'warn', 'error']) {
  console[kind] = (...args) => logged.push(readable(format(...args)))
}
for (const event of ['uncaughtException', 'unhandledRejection']) {
  process.on(event, (error) => {
    if (!server) finish({ broken: describe(error) })
    stray = describe(error)
  })
}

const own = new pg.Client({ connectionString: await localDatabase() })
await own.connect()

async function fill(rows) {
  await own.query('TRUNCATE "StayNight", "Stay", "Pitch", "Guest" RESTART IDENTITY CASCADE')
  for (const [table, list] of Object.entries(rows)) {
    if (!list.length) continue
    const keys = Object.keys(list[0]).map((key) => `"${key}"`)
    await own.query(
      `INSERT INTO "${table}" (${keys}) SELECT ${keys} FROM json_populate_recordset(null::"${table}", $1)`,
      [JSON.stringify(list)]
    )
    await own.query(`SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), (SELECT max(id) FROM "${table}"))`)
  }
}

await own.query(
  "CREATE FUNCTION grader_stop() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'could not write block 7 of relation'; END $$"
)
/** Makes the database fail on an event such as 'INSERT ON Stay'. */
async function failing(event, on) {
  if (!event) return
  const [action, table] = event.split(' ON ')
  await own.query(
    on
      ? `CREATE TRIGGER grader_stop BEFORE ${action} ON "${table}" FOR EACH ROW EXECUTE FUNCTION grader_stop()`
      : `DROP TRIGGER grader_stop ON "${table}"`
  )
}

let server
try {
  const { createApp } = await import('../src/app.ts')
  const app = createApp()
  if (typeof app?.listen !== 'function') finish({ broken: 'createApp() did not give back an Express app.' })
  server = await new Promise((resolve, reject) => {
    const listening = app.listen(0, '127.0.0.1', (error) => (error ? reject(error) : resolve(listening)))
  })
} catch (error) {
  finish({ broken: describe(error) })
}
const base = `http://127.0.0.1:${server.address().port}`

let silences = 0
async function send({ method = 'GET', path, json, body }) {
  logged = []
  stray = undefined
  const text = body ?? (json === undefined ? undefined : JSON.stringify(json))
  try {
    const res = await fetch(base + path, {
      method,
      headers: text === undefined ? {} : { 'content-type': 'application/json' },
      body: text,
      signal: AbortSignal.timeout(silences < 2 ? 4000 : 500)
    })
    const said = await res.text()
    let value
    try {
      value = JSON.parse(said)
    } catch {}
    // A route that forgot to stop goes on after its answer, so give it the time to show.
    await wait(40)
    return { status: res.status, text: said, json: value, logged, stray }
  } catch (error) {
    silences += 1
    return { silent: error.name === 'TimeoutError' ? 'No answer.' : describe(error), logged, stray }
  }
}

const results = []
for (const { rows, failOn, requests } of cases) {
  await fill(rows)
  await failing(failOn, true)
  const answers = []
  for (const request of requests) answers.push(await send(request))
  await failing(failOn, false)
  const tables = {}
  for (const table of ['Stay', 'StayNight']) {
    tables[table] = (await own.query(`SELECT * FROM "${table}" ORDER BY id`)).rows
  }
  results.push({ answers, tables })
}
finish({ results })
