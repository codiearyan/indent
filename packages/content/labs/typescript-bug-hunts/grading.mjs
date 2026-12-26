// What every check of this repo shares. A ticket spans a few files, and its first task is often done
// while the files still have errors: that is the point of the task. So a check compiles the
// learner's files beside a hidden one and only counts the errors it is about:
// - `types`: a hidden .ts file with lines that must compile and, under a `// @ts-expect-error:
//   <what should be refused>` line, lines that must not,
// - `own`: the errors in the learner's own files, for a task that ends with none,
// - `grow`: the errors that appear once a union of the story has one more member.
// `guard` judges a file of lines the learner wrote for the compiler, the way a test is judged:
// quiet beside the right types, loud beside each wrong version of them.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'

// A bigint crosses to the check as text with an n behind it, in both directions.
const DRIVER = `
const BIG = /^-?\\d+n$/
const revive = (v) =>
  typeof v === 'string' && BIG.test(v) ? BigInt(v.slice(0, -1)) : Array.isArray(v) ? v.map(revive) : v
const plain = (v) => {
  if (typeof v === 'bigint') return v + 'n'
  if (typeof v === 'number' && !Number.isFinite(v)) return { special: String(v) }
  if (v === undefined) return { special: 'undefined' }
  if (Array.isArray(v)) return v.map(plain)
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]))
  }
  return v
}
export async function call(file, name, args) {
  const mod = await import(new URL('../' + file, import.meta.url).href)
  if (typeof mod[name] !== 'function') return { missing: true }
  try {
    return { gave: plain(await mod[name](...revive(args))) }
  } catch (e) {
    return { threw: e instanceof Error ? e.message : String(e), kind: e?.name }
  }
}
export async function script(file, how) {
  const mod = await import(new URL('../' + file, import.meta.url).href)
  const run = await import(new URL('./run.mjs', import.meta.url).href)
  try {
    return { gave: plain(await run[how](mod)) }
  } catch (e) {
    return { threw: e instanceof Error ? e.message : String(e), kind: e?.name }
  }
}
`

const FLAGS = [
  ...['--noEmit', '--ignoreConfig', '--strict', '--pretty', 'false', '--target', 'es2024'],
  ...['--module', 'nodenext', '--allowImportingTsExtensions', '--erasableSyntaxOnly'],
  ...['--skipLibCheck', '--types', 'node']
]

export const fail = (name, message, output) => ({ name, passed: false, message, output })
export const pass = (name, output) => ({ name, passed: true, output })

const read = async (path) => (await readFile(path, 'utf8')).replaceAll('\r\n', '\n')

/** Compiles `files` of `dir`; null when the compiler itself did not run. */
async function compile(t, dir, files) {
  const require = createRequire(join(dir, 'noop.js'))
  const bin = join(dirname(require.resolve('typescript/package.json')), 'bin/tsc')
  const r = await t.node(dir, [bin, ...FLAGS, ...files], { timeoutMs: 40000 })
  const errors = []
  for (const line of r.stdout.split(/\r?\n/)) {
    const m = /^(.+?)\((\d+),\d+\): error (TS\d+): (.*)$/.exec(line)
    if (m) {
      errors.push({ path: m[1].replaceAll('\\', '/'), line: Number(m[2]), code: m[3], text: m[4] })
    } else if (errors.length && /^\s+\S/.test(line)) {
      const last = errors.at(-1)
      last.more = [last.more, line.trim()].filter(Boolean).slice(0, 3).join('\n  ')
    }
  }
  return r.timedOut || (r.code !== 0 && errors.length === 0) ? null : errors
}

const NO_COMPILER = 'The compiler could not run. Press Check again.'

const NOT_CODE =
  /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g
const blank = (text) => text.replace(/[^\n]/g, ' ')

/** Comments and text blanked out; what is inside `${...}` stays, because it is code. */
export const codeOnly = (source) =>
  source.replace(NOT_CODE, (m) =>
    m.startsWith('`')
      ? m.replace(/\$\{([^{}]*)\}|[^\n]/g, (part, code) =>
          code === undefined ? ' ' : `  ${code.replace(NOT_CODE, blank)} `
        )
      : blank(m)
  )

const SILENCERS = {
  any: /(?<![.\w$])any\b/g,
  as: /(?<=[\w$)\]}'"`]\s+|^\s*)as\s+(?!const\b)[A-Za-z_$({[]/gm,
  '!': /[\w$)\]]!(?!=)/g
}

/** The lines that switch the compiler off, by one of `kinds` or a @ts- comment. */
function silenced(source, kinds) {
  const lines = source.split('\n')
  const code = codeOnly(source.replace(/^\s*(?:im|ex)port\b[^;=]*?\bfrom\b/gm, blank))
  const at = new Set()
  for (const kind of kinds) {
    for (const m of code.matchAll(SILENCERS[kind])) at.add(code.slice(0, m.index + 1).split('\n').length)
  }
  lines.forEach((line, i) => /@ts-(ignore|expect-error|nocheck)/.test(line) && at.add(i + 1))
  return [...at].sort((a, b) => a - b).map((n) => `line ${n}: ${lines[n - 1].trim()}`)
}

const say = (errors, sources) =>
  errors
    .slice(0, 4)
    .map((e) => {
      const line = sources.get(e.path)?.split('\n')[e.line - 1]?.trim() ?? ''
      return `${e.path}:${e.line}  ${line}\n  ${e.text}${e.more ? `\n  ${e.more}` : ''}`
    })
    .join('\n\n')

function sayHidden(errors, source) {
  const lines = source.split('\n')
  return errors
    .filter((e, i) => errors.findIndex((other) => other.line === e.line) === i)
    .slice(0, 4)
    .map((e) => {
      if (e.code === 'TS2578') {
        const what = lines[e.line - 1].replace(/^.*@ts-expect-error:?\s*/, '')
        return `Compiles, but should be refused: ${what}\n  ${lines[e.line]?.trim() ?? ''}`
      }
      let c = e.line - 2
      while (c >= 0 && !/^\s*\/\//.test(lines[c]) && lines[c].trim()) c--
      const about = /^\s*\/\//.test(lines[c] ?? '') ? lines[c].replace(/^\s*\/\/\s*/, '') : ''
      return `${about ? `${about}, but this` : 'This'} does not compile:\n  ${lines[e.line - 1].trim()}\n  ${e.text}`
    })
    .join('\n\n')
}

const literal = (v) => {
  if (v?.special) return v.special
  if (typeof v === 'string') return /^-?\d+n$/.test(v) ? v : `'${v}'`
  if (Array.isArray(v)) return `[${v.map(literal).join(', ')}]`
  if (v && typeof v === 'object') {
    return `{ ${Object.entries(v)
      .map(([k, x]) => `${k}: ${literal(x)}`)
      .join(', ')} }`
  }
  return JSON.stringify(v)
}

const resultType = (code, name) => {
  const start = code.search(new RegExp(`\\bfunction\\s+${name}\\b`))
  if (start === -1) return null
  let depth = 0
  for (let i = code.indexOf('(', start); i < code.length; i++) {
    if (code[i] === '(') depth++
    if (code[i] === ')' && --depth === 0) return code.slice(i + 1).trimStart().startsWith(':')
  }
  return null
}

/**
 * Judges one task. Spec:
 * - file: the file the task is about; own: the files that must have no error left
 * - silencers: which of any, as and ! the task refuses in `file`; a @ts- comment always counts
 * - results: functions whose result type must be written out
 * - types: a chapter-relative .ts file, with messages { uses, misuse }
 * - grow: { file, find, put, least, name, message }: `find` replaced by `put` in the starter's `file`
 *   must give at least `least` lines with an error in the task's file
 * - cases: { name, fn, args } or { name, run }, with expected or judge(result), and a hint
 */
export async function judge(t, spec) {
  const { file } = spec
  const source = await read(join(t.workspace, file))
  const code = codeOnly(source)
  const extra = {}
  if (spec.types) extra['.grader/types.ts'] = t.chapterPath(spec.types)
  if (spec.cases?.some((c) => c.run)) extra['.grader/run.mjs'] = t.chapterPath('grader/run.mjs')
  const dir = await t.sandbox(extra)
  await mkdir(join(dir, '.grader'), { recursive: true })
  await writeFile(join(dir, '.grader/driver.mjs'), DRIVER)

  const cases = spec.cases ?? []
  const own = spec.own ?? []
  const wanted = [...new Set([file, ...own, ...(spec.types ? ['.grader/types.ts'] : [])])]
  const [errors, grown, hidden, ...runs] = await Promise.all([
    own.length || spec.types ? compile(t, dir, wanted) : [],
    spec.grow ? grow(t, spec.grow, file) : null,
    spec.types ? read(t.chapterPath(spec.types)) : '',
    ...cases.map((c) =>
      c.run
        ? t.call(dir, '.grader/driver.mjs', 'script', [file, c.run])
        : t.call(dir, '.grader/driver.mjs', 'call', [file, c.fn, c.args])
    )
  ])
  const sources = new Map(
    await Promise.all(
      [...new Set([file, ...own])].map(async (f) => [f, await read(join(dir, f)).catch(() => '')])
    )
  )

  const crash = runs.find((r) => !r.ok)
  if (crash) {
    return [
      fail(`${file} runs`, `Node stops before it can use ${file}. Read the first line of the error.`, crash.error)
    ]
  }
  const todo = runs.length > 0 && runs.some((r) => r.value.threw === 'Not implemented')
  if (todo) {
    const c = cases[runs.findIndex((r) => r.value.threw === 'Not implemented')]
    return [fail(`${c.fn ?? file} is written`, `${c.fn ?? file} still throws 'Not implemented'. Write it, then press Check again.`)]
  }

  const details = []
  const quiet = silenced(source, spec.silencers ?? [])
  if (quiet.length) {
    details.push(
      fail(
        `${file} keeps the compiler on`,
        spec.messages?.silencers ??
          'These lines tell the compiler to believe something it has not checked. That is how this bug stayed hidden. Give the value its real type, or check it.',
        quiet.join('\n')
      )
    )
  }
  if (errors === null) return [...details, fail('The compiler runs', NO_COMPILER)]

  for (const name of spec.results ?? []) {
    const written = resultType(code, name)
    details.push(
      written
        ? pass(`${name} says what it gives back`)
        : fail(
            `${name} says what it gives back`,
            written === null
              ? `Check cannot find function ${name} in ${file}. Keep the name and the word function.`
              : `Write the result type of ${name} yourself, after the round brackets. Without it the compiler works one out from the body, and then the body can never be wrong.`
          )
    )
  }

  if (own.length) {
    const left = errors.filter((e) => own.includes(e.path))
    details.push(
      left.length === 0
        ? pass('The compiler has nothing left to say')
        : fail(
            'The compiler has nothing left to say',
            'The compiler still stops. Run npm run types and take its errors one at a time, from the top.',
            say(left, sources)
          )
    )
  }

  if (spec.types) {
    const about = errors.filter((e) => e.path === '.grader/types.ts')
    const absent = about
      .map((e) => /no exported member(?: named)? '([\w$]+)'|declares '([\w$]+)' locally/.exec(e.text))
      .map((m) => m && (m[1] ?? m[2]))
      .find(Boolean)
    const loose = about.filter((e) => e.code === 'TS2578')
    const strict = about.filter((e) => e.code !== 'TS2578')
    if (absent) {
      details.push(
        fail(
          `${absent} is there`,
          `Check cannot find ${absent} in ${file}. It needs the name the task gives, and export in front of it.`
        )
      )
    } else {
      details.push(
        strict.length
          ? fail('Right uses compile', spec.messages.uses, sayHidden(strict, hidden))
          : pass('Right uses compile'),
        loose.length
          ? fail('Wrong uses are refused', spec.messages.misuse, sayHidden(loose, hidden))
          : pass('Wrong uses are refused')
      )
    }
  }

  cases.forEach((c, i) => {
    const r = runs[i].value
    const how = c.fn ? `${c.fn}(${c.args.map(literal).join(', ')})` : c.shown
    if (r.missing) {
      details.push(fail(c.name, `Check cannot find ${c.fn} in ${file}. Keep its name, and export in front of it.`))
      return
    }
    const ok = c.judge ? c.judge(r) : 'gave' in r && isDeepStrictEqual(r.gave, c.expected)
    const output = `${how}\n${'gave' in r ? `gave back ${literal(r.gave)}` : `stopped with ${r.kind}: ${r.threw}`}`
    details.push(ok ? pass(c.name, output) : fail(c.name, c.hint, output))
  })

  if (grown) {
    const lines = new Set(grown.errors?.map((e) => e.line))
    const caught = grown.errors?.length ? `The compiler stops here:\n${say(grown.errors, grown.sources)}` : 'The compiler says nothing.'
    details.push(
      grown.errors === null
        ? fail(spec.grow.name, NO_COMPILER)
        : lines.size >= (spec.grow.least ?? 1)
          ? pass(spec.grow.name)
          : fail(spec.grow.name, spec.grow.message, caught)
    )
  }
  return details
}

/** The new errors in `file` once a starter file has one more member in its union. */
async function grow(t, { file: changed, find, put }, file) {
  const dir = await t.sandbox()
  const before = await read(t.chapterPath(`starter/${changed}`))
  await writeFile(join(dir, changed), before)
  const now = await compile(t, dir, [file])
  await writeFile(join(dir, changed), before.replace(find, put))
  const after = await compile(t, dir, [file])
  const key = (e) => `${e.line} ${e.code}`
  const known = new Set(now?.map(key))
  return {
    errors: now && after && after.filter((e) => e.path === file && !known.has(key(e))),
    sources: new Map([[file, await read(join(dir, file))]])
  }
}

/**
 * Judges a guard: `guard` is the learner's file of lines for the compiler, about the types in
 * `target`. Beside the solution it must be quiet, beside each of `wrong` (chapter-relative
 * versions of `target`) it must not. Each of `wrong` has a source, a name and a message.
 */
export async function guard(t, { guard: file, target, wrong }) {
  const source = await read(join(t.workspace, file))
  const quiet = silenced(source.replace(/@ts-expect-error/g, ''), ['any', 'as', '!'])
  const beside = async (from) => {
    const dir = await t.sandbox({ [target]: t.chapterPath(from) })
    return (await compile(t, dir, [file]))?.filter((e) => e.path === file) ?? null
  }
  const [right, ...others] = await Promise.all([`solution/${target}`, ...wrong.map((w) => w.source)].map(beside))
  if (right === null || others.includes(null)) return [fail('The compiler runs', NO_COMPILER)]
  const lines = source.split('\n')
  const details = []
  if (quiet.length) {
    details.push(
      fail(
        `${file} uses real types`,
        'A guard with any, as or !, or with a comment that switches checking off, proves nothing about the types. Write the line the way somebody at the shop would.',
        quiet.join('\n')
      )
    )
  }
  const unused = right.filter((e) => e.code === 'TS2578')
  details.push(
    right.length === 0
      ? pass('Quiet beside the right types')
      : fail(
          'Quiet beside the right types',
          unused.length
            ? `Beside the right types, the compiler accepts a line you say it must refuse. Look at the line under that comment.`
            : 'Beside the right types, the compiler refuses a line of your guard. Either the line is wrong, or it belongs under a // @ts-expect-error comment.',
          right
            .slice(0, 3)
            .map((e) => `line ${e.line}: ${lines[e.line - 1]?.trim()}${e.code === 'TS2578' ? `\n  ${lines[e.line]?.trim() ?? ''}` : ''}\n  ${e.text}`)
            .join('\n\n')
        )
  )
  wrong.forEach((w, i) => {
    details.push(others[i].length ? pass(w.name) : fail(w.name, w.message))
  })
  return details
}
