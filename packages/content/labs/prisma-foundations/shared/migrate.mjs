// Copied into a check's sandbox as .grader/migrate.mjs. Runs the steps of a plan on one PostgreSQL
// of the sandbox: `{ to }` runs the learner's migrations up to that one, `{ sql, values }` asks the
// database. Stops at a migration that fails. The plan comes from a file and the results go to one,
// because a check only keeps the first part of what a program prints.
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import { localDatabase } from 'prisma/local-database'

const [plan, answer] = process.argv.slice(2)
const steps = JSON.parse(readFileSync(plan, 'utf8'))
const cli = fileURLToPath(new URL('./cli.mjs', import.meta.resolve('prisma/package.json')))
const connectionString = await localDatabase()

const migrate = (to) =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, [cli, 'db', 'migrate', '--to', to, '--no-advance-ref'], {
      env: { ...process.env, DATABASE_URL: connectionString },
      stdio: ['ignore', 'ignore', 'pipe']
    })
    let output = ''
    child.stderr.on('data', (chunk) => (output += chunk))
    child.on('close', (code) => resolve({ ok: code === 0, output }))
  })

async function ask({ sql, values }) {
  const client = new pg.Client({ connectionString })
  await client.connect()
  try {
    return { ok: true, rows: (await client.query(sql, values)).rows }
  } catch (e) {
    return { ok: false, state: e.code, output: e.message }
  } finally {
    await client.end()
  }
}

const results = []
for (const step of steps) {
  const result = step.to ? await migrate(step.to) : await ask(step)
  results.push(result)
  if (step.to && !result.ok) break
}
writeFileSync(answer, JSON.stringify(results))
process.exit(0)
