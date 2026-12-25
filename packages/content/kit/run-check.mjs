// Grader CLI. Prints one JSON line last on stdout and exits 0 whether tasks pass or fail.
// node run-check.mjs --chapter <dir> --workspace <dir> --sandbox-root <dir> --task <id> [--task <id> ...]
//   [--language typescript] when the workspace is the issue's TypeScript side; see typescript.mjs
import { parseArgs } from 'node:util'
import { readFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createContext } from './context.mjs'
import { clip } from './sandbox.mjs'
import { typescriptWorkspace } from './typescript.mjs'

const { values } = parseArgs({
  options: {
    chapter: { type: 'string' },
    workspace: { type: 'string' },
    'sandbox-root': { type: 'string' },
    task: { type: 'string', multiple: true },
    language: { type: 'string' }
  }
})
if (!values.chapter || !values.workspace || !values['sandbox-root'] || !values.task?.length) {
  throw new Error('Usage: run-check.mjs --chapter <dir> --workspace <dir> --sandbox-root <dir> --task <id>...')
}

const chapter = resolve(values.chapter)
const sandboxRoot = resolve(values['sandbox-root'])
const { checks } = await import(pathToFileURL(join(chapter, 'grader', 'checks.mjs')).href)

async function runTask(taskId, workspace = resolve(values.workspace)) {
  const { t, cleanup } = createContext({
    chapter,
    workspace,
    sandboxRoot
  })
  let details
  try {
    details = checks[taskId]
      ? await checks[taskId](t)
      : [{ name: 'Checks exist', passed: false, message: `This issue has no checks for task ${taskId}.` }]
  } catch (err) {
    details = [{ name: 'Check ran', passed: false, message: `The check itself failed: ${err?.message ?? err}` }]
  } finally {
    await cleanup()
  }
  return graded(taskId, details)
}

const graded = (taskId, details) => ({
  taskId,
  passed: details.length > 0 && details.every((d) => d.passed),
  details
})

async function runTypeScript(taskIds) {
  const { tasks } = JSON.parse(await readFile(join(chapter, 'chapter.json'), 'utf8'))
  const side = await typescriptWorkspace(resolve(values.workspace), sandboxRoot)
  try {
    if (side.unreadable) return taskIds.map((id) => graded(id, [side.unreadable]))
    const fileOf = (task) => side.rename(task.file)
    const files = tasks.map(fileOf)
    return await Promise.all(
      taskIds.map(async (id) => {
        const { details } = await runTask(id, side.workspace)
        const own = details.map((d) => ({
          ...d,
          name: side.rename(d.name),
          message: side.rename(d.message),
          output: side.rename(d.output)
        }))
        const failing = own.some((d) => !d.passed)
        const types = side.types(fileOf(tasks.find((task) => task.id === id)), files, failing)
        return graded(id, [...own, { ...types, output: types.output && clip(types.output) }])
      })
    )
  } finally {
    await side.cleanup()
  }
}

const results =
  values.language === 'typescript'
    ? await runTypeScript(values.task)
    : await Promise.all(values.task.map((id) => runTask(id)))
process.stdout.write(JSON.stringify({ results }) + '\n')
