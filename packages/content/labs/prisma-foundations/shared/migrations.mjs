// Reads the learner's migrations/ folder and runs it on a database of the check. The issues after
// this one use it too.
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fail, prisma } from './checks-lib.mjs'

const runner = fileURLToPath(new URL('./migrate.mjs', import.meta.url))
const FOLDER = 'migrations/app'
const EMITTED = 'src/prisma/contract.json'

const json = (path) => readFile(path, 'utf8').then(JSON.parse, () => null)
export const columns = (contract, table) =>
  contract?.storage.namespaces.public?.entries.table?.[table]?.columns ?? {}

/** A step of `replay` that puts rows in a table. */
export const insert = (table, rows) => {
  const keys = Object.keys(rows[0]).map((key) => `"${key}"`)
  return {
    sql: `INSERT INTO "${table}" (${keys}) SELECT ${keys} FROM json_populate_recordset(null::"${table}", $1)`,
    values: [JSON.stringify(rows)]
  }
}

/**
 * The migrations of the workspace, oldest first, each with the contract it starts from and ends at
 * (`before` is null for one that starts from an empty database), `applied`: the contract the learner's
 * own database is at, and `contract`: the one their code works with.
 */
export async function history(t) {
  const dir = await t.sandbox()
  const snapshot = (hash) => hash && json(join(dir, 'migrations/snapshots', hash, 'contract.json'))
  const names = await readdir(join(dir, FOLDER)).catch(() => [])
  const migrations = (
    await Promise.all(
      names.map(async (name) => {
        const [about, steps] = await Promise.all(
          ['migration.json', 'ops.json'].map((file) => json(join(dir, FOLDER, name, file)))
        )
        if (!about) return null
        const [before, after] = await Promise.all([snapshot(about.from), snapshot(about.to)])
        return { name, createdAt: about.createdAt, before, after, empty: !steps?.length }
      })
    )
  )
    .filter(Boolean)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const ref = await json(join(dir, FOLDER, 'refs/db.json'))
  const contract = await json(join(dir, EMITTED))
  return { migrations, applied: await snapshot(ref?.hash), contract }
}

/** Why no migration adds what the task asks for: `has` looks for it in a contract. */
async function unplanned(t, has) {
  const dir = await t.sandbox()
  const old = await json(join(dir, EMITTED))
  const { ok, output } = await prisma(t, dir, 'contract', 'emit')
  if (!ok) return { why: 'unreadable', output }
  if (!has(await json(join(dir, EMITTED)))) return { why: 'missing' }
  return { why: has(old) ? 'unplanned' : 'stale' }
}

/** What is wrong with a migration.ts that was edited: it still has placeholders, or was not run. */
async function uncompiled(t, name) {
  const dir = await t.sandbox()
  const ops = join(dir, FOLDER, name, 'ops.json')
  const before = await readFile(ops, 'utf8').catch(() => '')
  const r = await t.node(dir, [`${FOLDER}/${name}/migration.ts`], { timeoutMs: 20000 })
  if (/UNFILLED_PLACEHOLDER|unfilled placeholder/i.test(r.stderr + r.stdout))
    return { why: 'placeholder' }
  if (r.code !== 0) return { why: 'broken', output: r.stderr.replaceAll(`${dir}/`, '') }
  return before === (await readFile(ops, 'utf8')) ? null : { why: 'stale' }
}

/**
 * The migration that brings `thing` to the database, or `{ problem }` when the learner has not got
 * that far. `has` looks for it in a contract. `applied` is a result about the learner's own database.
 */
export async function added(t, { migrations, applied }, { thing, has, missing }) {
  const name = `A migration adds ${thing}`
  if (migrations.length === 0) {
    return { problem: fail(name, 'There is no migration at all yet. Task 1 plans the first one.') }
  }
  const found = migrations.findLast((m) => has(m.after) && !has(m.before))
  if (!found) {
    const { why, output } = await unplanned(t, has)
    return {
      problem: fail(
        name,
        {
          unreadable: 'Prisma stops at src/prisma/contract.prisma. It names the line below.',
          missing,
          stale: `${thing} is in your contract, but Prisma has not read that version yet. Emit the contract, then plan the migration.`,
          unplanned: `${thing} is in your contract, and no migration brings it to the database yet. Plan one.`
        }[why],
        output
      )
    }
  }
  if (!found.before) {
    return {
      problem: fail(
        name,
        migrations.length === 1
          ? `Your first migration already makes ${thing}, so a database that has pitches in it never gets it. Take it out of the contract again, run npm run undo, and start with Task 1 as it says.`
          : `The migration ${found.name} starts from an empty database: it makes every table once more. That happens when the migration before it was never applied. Run npm run undo, then plan it again.`
      )
    }
  }
  const mine = Boolean(applied && has(applied))
  return {
    found,
    newest: migrations.findLast((m) => has(m.after)),
    applied: {
      name: 'Your own database has it too',
      passed: mine,
      message: mine
        ? undefined
        : 'The migration is there, but it has not run on your own database. Planning only writes the files, and a second command applies them.'
    }
  }
}

/**
 * The result for a migration that did not run. `results` are the ones of a replay that first goes to
 * the migration before it; `message` turns Prisma's answer into what to look at.
 */
export async function refused(t, { name }, results, message) {
  if (results.length === 1) {
    return fail(
      'The migrations before it run',
      'One of the migrations before this one does not run on an empty database. Put that right first.',
      results[0].output
    )
  }
  const { why, output } = (await uncompiled(t, name)) ?? {}
  const file = `migrations/app/${name}/migration.ts`
  return fail(
    'The migration runs on a database with pitches in it',
    {
      placeholder: `${file} still has a placeholder where one of your queries should be.`,
      broken: `Node stops when it runs ${file}. Read the error below.`,
      stale: `You changed ${file}, but Prisma runs the steps in the ops.json beside it, and those are older. Run the file with node, as the lesson does.`
    }[why] ?? message(results.at(-1).output),
    output?.slice(0, 900) ?? results.at(-1).output
  )
}

/** Runs the steps of migrate.mjs on an empty database and gives one result per step. */
export async function replay(t, steps) {
  const dir = await t.sandbox({ '.grader/migrate.mjs': runner })
  const [plan, answer] = ['plan.json', 'answer.json'].map((file) => join(dir, '.grader', file))
  await writeFile(plan, JSON.stringify(steps))
  const r = await t.node(dir, [join('.grader', 'migrate.mjs'), plan, answer], { timeoutMs: 60000 })
  const results = await json(answer)
  if (!results) throw new Error(r.stderr || 'The database did not answer.')
  return results.map((step) =>
    step.output ? { ...step, output: refusal(step.output.replaceAll(`${dir}/`, '')) } : step
  )
}

/** The part of Prisma's answer that says what went wrong, without its list of commands. */
const refusal = (output) => {
  const lines = output.split('\n').filter((line) => /^✘ \[|^\s+why:/.test(line))
  return (lines.length ? lines.join('\n') : output.trim()).slice(0, 900)
}
