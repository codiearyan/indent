// What the checks of every issue share. A check copies the workspace, makes library.db there from
// SQL of its own or with drizzle-kit, runs the learner's functions on rows of its own (run.mjs) and
// looks at what came back, at the SQL that was sent and at the rows that are left.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

const runner = fileURLToPath(new URL('./run.mjs', import.meta.url))

export const same = (a, b) => isDeepStrictEqual(a, b)
const clip = (text, max = 900) => (text.length > max ? `${text.slice(0, max)} ...` : text)
export const fail = (name, message, output) => [{ name, passed: false, message, output }]

/** A fresh copy of the workspace without its library.db; `sql` makes the tables of a new one. */
export async function sandbox(t, sql) {
  const dir = await t.sandbox({ '.grader/run.mjs': runner })
  for (const end of ['', '-journal', '-wal', '-shm']) {
    await rm(join(dir, `library.db${end}`), { force: true })
  }
  if (sql) {
    const db = new DatabaseSync(join(dir, 'library.db'))
    db.exec(sql)
    db.close()
  }
  return dir
}

function bin(dir, name, file) {
  const require = createRequire(join(dir, 'noop.js'))
  let at = dirname(require.resolve(name))
  while (!at.endsWith(name)) at = dirname(at)
  return join(at, file)
}

/** Runs drizzle-kit in the sandbox: `kit(t, dir, 'push')`. */
export async function kit(t, dir, ...args) {
  const r = await t.node(dir, [bin(dir, 'drizzle-kit', 'bin.js'), ...args], { timeoutMs: 30000 })
  const output = (r.stdout + r.stderr)
    // Spinners redraw their line, and the paths are the sandbox's.
    .replace(/\x1b\[[0-9;]*[A-Za-z]/g, '')
    .replace(/^.*\[[⣷⣯⣟⡿⢿⣻⣽⣾]\].*$\n?/gm, '')
    .replaceAll(`${dir}/`, '')
    .replaceAll(`${dir}\\`, '')
  return { ok: r.code === 0 && !/\[✗\]/.test(output), output: clip(output.trim(), 1500) }
}

/** Opens the library.db of a sandbox, read by `read(db)`; `query` gives plain rows. */
export function inspect(dir, read) {
  const db = new DatabaseSync(join(dir, 'library.db'))
  try {
    return read({
      query: (sql, ...params) =>
        db
          .prepare(sql)
          .all(...params)
          .map((row) => ({ ...row })),
      exec: (sql) => db.exec(sql)
    })
  } finally {
    db.close()
  }
}

/** Shows a value the way the learner's terminal would. */
export const show = (res) =>
  res.kind === 'undefined' ? 'undefined' : JSON.stringify(res.value, null, 2)

/** Runs the cases in one process of `dir`, each on its own rows. */
export async function run(t, dir, cases) {
  const plan = join(dir, '.grader', `plan-${Math.random().toString(36).slice(2)}.json`)
  await writeFile(plan, JSON.stringify({ cases }))
  const r = await t.node(dir, [join('.grader', 'run.mjs'), plan], { timeoutMs: 20000 })
  const out = await readFile(`${plan}.out`, 'utf8').catch(() => null)
  if (out === null) {
    const why = r.timedOut ? 'It ran for too long and was stopped.' : r.stderr || r.stdout
    return { crashed: clip(why.replaceAll(dir, '.')) }
  }
  return { results: JSON.parse(out) }
}

const called = (c) => `${c.fn}(${(c.args ?? []).map((a) => JSON.stringify(a)).join(', ')})`

/**
 * Judges the cases of one task. A case is
 * `{ name, file, fn, args, rows, failOn, ok(value, res), hint, output(res) }`: `rows` fills the
 * tables, `failOn` is a trigger event that makes the database fail ('INSERT ON "loans"'), `hint` is a
 * text or a function of the result. A function that is missing or not written yet is said once.
 */
export async function judge(t, { sql, dir, cases }) {
  const at = dir ?? (await sandbox(t, sql))
  const { results, crashed } = await run(t, at, cases)
  if (crashed) {
    return fail(
      'Your code runs',
      'The check could not run your code. Read the error below.',
      crashed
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
