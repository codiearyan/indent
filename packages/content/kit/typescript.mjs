// Grades an issue done in TypeScript with the checks written for its JavaScript. The checks get a
// copy of the workspace with the types taken out and the file names they know; the compiler reads
// the learner's own files.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, posix } from 'node:path'
import { spawn } from 'node:child_process'
import { childEnv, collect, makeSandbox } from './sandbox.mjs'

const SCRIPT = /\.tsx?$/
const asJs = (file) => file.replace(/\.ts(x?)$/, '.js$1')
const slashes = (file) => file.replaceAll('\\', '/')
// A relative import, or the src of a page's script, that names a TypeScript file.
const IMPORT = /(\bfrom\s*|\bimport\s*\(?\s*|\bsrc=)(["'])([^"'\n]+?)\.ts(x?)\2/g
// TypeScript also takes the name a file has once it is JavaScript, whichever ending it came from.
const JS_IMPORT = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.[^"'\n]+?)\.js\2/g
const MORE_LINES = 4

/** The code of `file` with its imports naming the files of the JavaScript copy. */
export function renameImports(code, file, files) {
  return code
    .replace(IMPORT, '$1$2$3.js$4$2')
    .replace(JS_IMPORT, (all, lead, quote, path) =>
      files.includes(`${posix.join(posix.dirname(file), path)}.tsx`)
        ? `${lead}${quote}${path}.jsx${quote}`
        : all
    )
}

/** The errors in what the compiler printed: `{ file, line, text }`. */
export function readErrors(printed) {
  const errors = []
  for (const line of printed.split(/\r?\n/)) {
    const start = line.match(/^(.+?)\((\d+),\d+\): error TS\d+: (.*)$/)
    if (start) errors.push({ file: slashes(start[1]), line: Number(start[2]), text: start[3], more: 0 })
    else if (/^\s+\S/.test(line) && errors.length && errors.at(-1).more++ < MORE_LINES) {
      errors.at(-1).text += `\n${line}`
    }
  }
  return errors
}

const COMPILER = [
  '--ignoreConfig',
  '--noEmit',
  '--strict',
  // Each file loses its types on its own, here and in the Browser panel.
  '--isolatedModules',
  '--target', 'es2022',
  '--lib', 'es2023,dom,dom.iterable',
  '--module', 'preserve',
  '--moduleResolution', 'bundler',
  '--jsx', 'react-jsx',
  '--allowImportingTsExtensions',
  '--resolveJsonModule',
  '--skipLibCheck',
  '--types', 'node'
]

const listFiles = async (dir) =>
  (await readdir(dir, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile() && !/[\\/]node_modules([\\/]|$)/.test(entry.parentPath))
    .map((entry) => slashes(join(entry.parentPath, entry.name).slice(dir.length + 1)))
    .filter((file) => !file.startsWith('.indent/'))

/** `{ dir, files, broken }`: the JavaScript copy, the learner's files, and what could not be read. */
async function toJavaScript(workspace, sandboxRoot) {
  const dir = await makeSandbox(workspace, sandboxRoot)
  const all = await listFiles(dir)
  const files = all.filter((file) => SCRIPT.test(file) && !file.endsWith('.d.ts'))
  const { transform } = createRequire(join(dir, 'noop.js'))('esbuild')
  const broken = []
  await Promise.all([
    ...files.map(async (file) => {
      try {
        const { code } = await transform(await readFile(join(dir, file), 'utf8'), {
          loader: file.endsWith('x') ? 'tsx' : 'ts',
          jsx: 'preserve',
          target: 'esnext',
          // Said here, with the learner's line; the bundler would say it about the copy's.
          logOverride: { 'assign-to-constant': 'error' },
          sourcefile: file
        })
        await writeFile(join(dir, asJs(file)), renameImports(code, file, files))
        await rm(join(dir, file))
      } catch (error) {
        const at = error.errors?.[0]
        broken.push(at?.location ? `${file}:${at.location.line} ${at.text}` : `${file} ${error}`)
      }
    }),
    ...all
      .filter((file) => file.endsWith('.html'))
      .map(async (file) => {
        const html = await readFile(join(dir, file), 'utf8')
        await writeFile(join(dir, file), renameImports(html, file, files))
      })
  ])
  return { dir, files, broken: broken.sort() }
}

/** What the compiler says about the learner's files: `{ file, line, text }` for each error. */
async function typeErrors(workspace, files) {
  if (!files.length) return []
  const require = createRequire(join(workspace, 'noop.js'))
  const tsc = join(dirname(require.resolve('typescript/package.json')), 'bin/tsc')
  const child = spawn(process.execPath, [tsc, ...COMPILER, ...files.map((file) => `./${file}`)], {
    cwd: workspace,
    env: childEnv()
  })
  const run = await collect(child, 30000, (text) => text)
  if (run.timedOut) throw new Error('the TypeScript compiler took longer than 30 seconds')
  const errors = readErrors(run.stdout)
  if (run.code !== 0 && !errors.length) {
    throw new Error(`the TypeScript compiler stopped: ${run.stdout || run.stderr}`)
  }
  return errors
}

/**
 * Prepares the grading of a TypeScript workspace:
 * - `workspace`: the JavaScript copy the checks read
 * - `unreadable`: one detail when a file is not TypeScript the compiler can read, else null
 * - `types(taskFile, taskFiles, failing)`: the detail on the types of a task. An error in a file
 *   another task is about waits for that task, unless this one fails and may fail because of it.
 * - `rename(text)`: puts the learner's own file names in a check's message
 */
export async function typescriptWorkspace(workspace, sandboxRoot) {
  const [copy, compiled] = await Promise.allSettled([
    toJavaScript(workspace, sandboxRoot),
    listFiles(workspace).then((all) => typeErrors(workspace, all.filter((file) => SCRIPT.test(file))))
  ])
  if (copy.status === 'rejected') throw copy.reason
  const { dir, files, broken } = copy.value
  if (compiled.status === 'rejected') {
    await rm(dir, { recursive: true, force: true })
    throw compiled.reason
  }
  const found = compiled.value
  const names = new Map(files.map((file) => [asJs(file).split('/').pop(), file.split('/').pop()]))
  return {
    workspace: dir,
    cleanup: () => rm(dir, { recursive: true, force: true }),
    unreadable: broken.length
      ? {
          name: 'The code can be read',
          passed: false,
          message: 'A file could not be read as TypeScript. The line below names the file and the place to look at.',
          output: broken.join('\n')
        }
      : null,
    types(taskFile, taskFiles, failing) {
      const mine = found.filter(
        ({ file }) => failing || file === taskFile || !taskFiles.includes(file)
      )
      const [first] = mine
      return {
        name: 'The types hold',
        passed: !first,
        message: first && `The compiler refuses line ${first.line} of ${first.file}. Read what it says below, then look at what that line gives and what is expected there.`,
        output: first && mine.map(({ file, line, text }) => `${file}:${line} ${text}`).join('\n')
      }
    },
    rename: (text) =>
      text?.replace(/[\w-]+(?:\.[\w-]+)*\.jsx?\b/g, (name) => names.get(name) ?? name)
  }
}
