// What the checks of every issue share. A check copies the workspace, makes its PostgreSQL there from
// the learner's contract, runs the learner's functions on rows of its own (run.mjs) and looks at what
// came back, at the SQL that was sent and at the rows that are left.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

const runner = fileURLToPath(new URL('./run.mjs', import.meta.url))

const CONTRACT = 'src/prisma/contract.prisma'
const EMITTED = 'src/prisma/contract.json'

export const same = (a, b) => isDeepStrictEqual(a, b)
const clip = (text, max = 900) => (text.length > max ? `${text.slice(0, max)} ...` : text)
export const fail = (name, message, output) => [{ name, passed: false, message, output }]

const bin = (dir, name, file) =>
  join(dirname(createRequire(join(dir, 'noop.js')).resolve(`${name}/package.json`)), file)

/** A fresh copy of the workspace, without a database. */
export const sandbox = (t) => t.sandbox({ '.grader/run.mjs': runner })

/** Runs a prisma command in the sandbox: `prisma(t, dir, 'contract', 'emit')`. */
export async function prisma(t, dir, ...args) {
  const r = await t.node(dir, [bin(dir, 'prisma', 'cli.mjs'), ...args], { timeoutMs: 30000 })
  const output = (r.stderr + r.stdout).replaceAll(`${dir}/`, '').replaceAll(`${dir}\\`, '')
  return { ok: r.code === 0, output: clip(output.trim(), 1500) }
}

let made
/**
 * A sandbox whose database has the tables of the learner's contract, or `{ problem }` with the
 * result to give back. The tables are made once per check run and copied for each task.
 */
export async function database(t) {
  made ??= (async () => {
    const [dir, fresh] = await Promise.all([sandbox(t), sandbox(t)])
    // Side by side, each in its own copy, because both take a second or more.
    const [emitted, updated] = await Promise.all([
      prisma(t, fresh, 'contract', 'emit'),
      prisma(t, dir, 'db', 'update', '--yes')
    ])
    if (!emitted.ok) {
      return {
        problem: fail(
          'Prisma can read your contract',
          'Prisma stops at src/prisma/contract.prisma. It names the line below.',
          emitted.output
        )
      }
    }
    const [before, after] = await Promise.all(
      [dir, fresh].map((at) => readFile(join(at, EMITTED), 'utf8').catch(() => null))
    )
    if (before === null || !same(JSON.parse(before), JSON.parse(after))) {
      return {
        problem: fail(
          'The generated files are up to date',
          'Your contract changed since the last time Prisma generated its files from it, so your code still works with the old one. Run npx prisma contract emit.'
        )
      }
    }
    if (!updated.ok) {
      return {
        problem: fail(
          'Prisma can make the tables',
          'The database refused the tables of your contract. Read what it says below.',
          updated.output
        )
      }
    }
    return { dir }
  })()
  const { dir: from, problem } = await made
  if (problem) return { problem }
  const dir = await sandbox(t)
  await mkdir(join(dir, '.indent'), { recursive: true })
  await cp(join(from, '.indent/database'), join(dir, '.indent/database'), { recursive: true })
  return { dir }
}

/** Asks the database of a sandbox; `sql` is the check's own. Gives plain rows. */
export async function query(t, dir, sql) {
  const file = join(dir, '.grader', 'query.mjs')
  await writeFile(
    file,
    `import { writeFileSync } from 'node:fs'
import pg from 'pg'
import { localDatabase } from 'prisma/local-database'
const client = new pg.Client({ connectionString: await localDatabase() })
await client.connect()
const { rows } = await client.query(${JSON.stringify(sql)})
writeFileSync(${JSON.stringify(`${file}.out`)}, JSON.stringify(rows))
await client.end()
`
  )
  const r = await t.node(dir, [file], { timeoutMs: 20000 })
  const out = await readFile(`${file}.out`, 'utf8').catch(() => null)
  await rm(`${file}.out`, { force: true })
  if (out === null) throw new Error(r.stderr || 'The database did not answer.')
  return JSON.parse(out)
}

// A query without its last call is a value like any other, and prints as pages of Prisma's insides.
const unsent = (res) => Boolean(res.value?.ctx?.runtime)

/** Shows a value the way the learner's terminal would. */
export const show = (res) => {
  if (res.kind === 'undefined') return 'undefined'
  if (unsent(res)) return 'A query that was never sent to the database.'
  return JSON.stringify(res.value, null, 2)
}

/** Runs the cases in one process of `dir`, each on its own rows. */
export async function run(t, dir, cases) {
  const plan = join(dir, '.grader', `plan-${Math.random().toString(36).slice(2)}.json`)
  await writeFile(plan, JSON.stringify({ cases }))
  const r = await t.node(dir, [join('.grader', 'run.mjs'), plan], { timeoutMs: 30000 })
  const out = await readFile(`${plan}.out`, 'utf8').catch(() => null)
  if (out === null) {
    const why = r.timedOut ? 'It ran for too long and was stopped.' : r.stderr || r.stdout
    return { crashed: clip(why.replaceAll(dir, '.')) }
  }
  return { results: JSON.parse(out) }
}

const called = (c) =>
  (c.calls ?? [c.args ?? []])
    .map((args) => `${c.fn}(${args.map((a) => JSON.stringify(a)).join(', ')})`)
    .join('\n')

/**
 * Judges the cases of one task. A case is
 * `{ name, file, fn, args, calls, rows, failOn, ok(value, res), hint, output(res) }`: `rows` fills
 * the tables, `calls` starts several calls at once in place of one with `args`, `failOn` is an event
 * that makes the database fail ('INSERT ON Stay'), `hint` is a text or a function of the result. A
 * function that is missing or not written yet is said once.
 */
export async function judge(t, { dir, cases }) {
  let at = dir
  if (!at) {
    const made = await database(t)
    if (made.problem) return made.problem
    at = made.dir
  }
  const { results, crashed } = await run(t, at, cases)
  if (crashed) {
    return fail(
      'Your code runs',
      'The check could not run your code. Read the error below.',
      crashed
    )
  }
  const unready = results.find((res) => res.unready)
  if (unready) {
    return fail(
      'The tables are ready',
      'The rows of this check do not fit the tables of your contract. Finish the tasks about src/prisma/contract.prisma first, with the names they ask for.',
      unready.unready
    )
  }
  const missing = results.findIndex((res) => res.missing)
  if (missing >= 0) {
    const { fn, file } = cases[missing]
    return fail(`${fn} is there`, `The check looks for an exported function ${fn} in ${file}.`)
  }
  if (results.some((res) => /Not implemented/.test(res.error ?? ''))) {
    const { fn, file } = cases[results.findIndex((res) => /Not implemented/.test(res.error ?? ''))]
    return fail(
      `${fn} is written`,
      `Something ${fn} runs in ${file} still throws 'Not implemented'. Replace that line with your code.`
    )
  }
  const unread = results.findIndex((res) => /^(SyntaxError|ParseError)/.test(res.error ?? ''))
  if (unread >= 0) {
    return fail(
      'Node can read your file',
      `Node stopped while it read ${cases[unread].file} or a file it imports. Look for a bracket, a quote or a comma that is missing, or run it in your terminal to see the line.`,
      results[unread].error
    )
  }
  return cases.map((c, i) => {
    const res = results[i]
    const expected = c.throws ? Boolean(res.error) : !res.error
    let passed = false
    try {
      passed = expected && Boolean(c.ok(res.value, res))
    } catch {
      // The value has another shape than the case reads, so it is not the right one.
    }
    const hint = typeof c.hint === 'function' ? c.hint(res) : c.hint
    return {
      name: c.name,
      passed,
      message: passed
        ? undefined
        : res.error && !c.throws
          ? (c.onError?.(res.error) ?? 'Your function threw an error. Read it below.')
          : unsent(res)
            ? `${c.fn} gives back a query, not what the query finds. Nothing has gone to the database yet.`
            : hint,
      output: passed
        ? undefined
        : clip(`${called(c)}\n${res.error ?? c.output?.(res) ?? show(res)}`)
    }
  })
}

/** The SELECTs a case sent, for a check that counts them. */
export const reads = (res) => res.sql.filter((sql) => /^\s*(select|with)\b/i.test(sql))

let compiled
/**
 * Type-checks the learner's copy once per check run and gives a result for `file` only, so a task
 * is not held back by another file. `extra` maps a path in the sandbox to a type test of the issue.
 */
export async function types(t, file, extra = {}) {
  const only = Object.keys(extra).length === 0
  const pending = only && compiled ? compiled : compile(t, extra)
  if (only) compiled = pending
  const errors = (await pending).filter((e) => e.path === file || Object.hasOwn(extra, e.path))
  const first = errors[0]
  return {
    name: 'TypeScript has no complaints',
    passed: errors.length === 0,
    message: first
      ? first.path === file
        ? `TypeScript stops at line ${first.line} of ${file}. Run npx tsc to see it in your terminal.`
        : extra[first.path].message
      : undefined,
    output: first
      ? errors
          .filter((e) => e.path === file)
          .slice(0, 3)
          .map((e) => `${e.path}:${e.line} ${e.text}`)
          .join('\n') || undefined
      : undefined
  }
}

async function compile(t, extra) {
  const dir = await t.sandbox(
    Object.fromEntries(
      Object.entries(extra).map(([path, { source }]) => [path, t.chapterPath(source)])
    )
  )
  await writeFile(
    join(dir, 'tsconfig.check.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'es2024',
        module: 'nodenext',
        strict: true,
        noEmit: true,
        allowImportingTsExtensions: true,
        erasableSyntaxOnly: true,
        skipLibCheck: true,
        resolveJsonModule: true,
        types: ['node']
      },
      include: ['*.ts', 'src', ...Object.keys(extra)]
    })
  )
  const r = await t.node(
    dir,
    [bin(dir, 'typescript', 'bin/tsc'), '-p', 'tsconfig.check.json', '--pretty', 'false'],
    {
      timeoutMs: 40000
    }
  )
  return r.stdout.split(/\r?\n/).flatMap((line) => {
    const m = /^(.+?)\((\d+),\d+\): error TS\d+: (.*)$/.exec(line)
    return m ? [{ path: m[1].replaceAll('\\', '/'), line: Number(m[2]), text: m[3] }] : []
  })
}
