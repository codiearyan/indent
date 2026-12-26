// Copied into a check's sandbox as .grader/api.mjs. Starts the learner's app on a free port, and
// sends it one request at a time, each on fresh rows. The app is always closed again.
import { DatabaseSync, StatementSync } from 'node:sqlite'
import { setTimeout as wait } from 'node:timers/promises'

const own = new DatabaseSync('library.db', { timeout: 2000 })
own.exec('PRAGMA foreign_keys = OFF')

const SCHEMA = `
  DROP TABLE IF EXISTS loans; DROP TABLE IF EXISTS members; DROP TABLE IF EXISTS tools;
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
  CREATE INDEX loans_by_tool ON loans (toolId);
  CREATE UNIQUE INDEX one_open_loan ON loans (toolId) WHERE returnedOn IS NULL;
`

// Runs once, right before the learner's first UPDATE of loans reaches the database.
let rival
for (const method of ['all', 'get', 'run', 'iterate']) {
  const original = StatementSync.prototype[method]
  StatementSync.prototype[method] = function (...params) {
    if (rival && /update\s+["`[]?loans\b/i.test(this.sourceSQL)) {
      const act = rival
      rival = undefined
      act()
    }
    return original.apply(this, params)
  }
}

const describe = (value) =>
  value instanceof Error
    ? `${value.name}: ${value.message}${value.cause instanceof Error ? `\n${value.cause.message}` : ''}`
    : String(value)

async function send(base, { method = 'GET', path, json, raw = JSON.stringify(json) }) {
  try {
    const res = await fetch(base + path, {
      method,
      headers: raw === undefined ? {} : { 'content-type': 'application/json' },
      body: raw,
      signal: AbortSignal.timeout(3000)
    })
    const text = await res.text()
    let body
    try {
      body = JSON.parse(text)
    } catch {}
    return { status: res.status, text: text.slice(0, 2000), json: body }
  } catch (error) {
    return {
      error:
        error.name === 'TimeoutError'
          ? 'There was no answer within 3 seconds.'
          : `The connection failed: ${error.cause?.message ?? error.message}`
    }
  }
}

/**
 * Plays `{ req, sql, rival }` cases on `rows`: `sql` runs before the request. Stops at the first
 * request without an answer.
 */
export async function play(rows, cases) {
  const { db } = await import('../src/db.ts')
  const { createApp } = await import('../src/app.ts')
  const app = createApp()
  if (typeof app?.listen !== 'function')
    throw new Error('createApp() did not give back an Express app')
  let logged = []
  for (const name of ['error', 'log', 'warn', 'info']) {
    console[name] = (...parts) => logged.push(parts.map(describe).join(' '))
  }
  // A promise nobody waited for fails after its case, and the other cases should still run.
  process.on('unhandledRejection', (error) => logged.push(describe(error)))
  const server = app.listen(0, '127.0.0.1')
  try {
    await new Promise((resolve, reject) => server.once('listening', resolve).once('error', reject))
    const base = `http://127.0.0.1:${server.address().port}`
    const results = []
    for (const one of cases) {
      own.exec(SCHEMA)
      own.exec(rows)
      if (one.sql) own.exec(one.sql)
      rival = one.rival && (() => db.$client.exec(one.rival))
      logged = []
      const res = await send(base, one.req)
      // Code that goes on after its answer fails a moment later.
      await wait(5)
      rival = undefined
      const loans = own
        .prepare('SELECT * FROM loans ORDER BY id')
        .all()
        .map((row) => ({ ...row }))
      results.push({ ...res, logged, loans })
      // Waiting again for every case after this one would take longer than the check has.
      if (res.error) break
    }
    return results
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
    own.close()
  }
}
