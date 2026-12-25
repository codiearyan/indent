import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { codeOnly, judge } from '../../grading.mjs'

const FILE = 'src/tools.ts'

/** The code of Task `task` up to the next task, or null when judge has to say what is wrong. */
async function taskCode(t, task) {
  const lines = (await readFile(join(t.workspace, FILE), 'utf8')).split('\n')
  const numbers = lines.map((line) => /^\s*(?:\/\/+|\/\*+)\s*task\s*(\d+)\b/i.exec(line)?.[1])
  const start = numbers.indexOf(String(task))
  if (start === -1) return null
  const next = numbers.findIndex((n, i) => i > start && n !== undefined)
  const all = codeOnly(lines.join('\n')).split('\n')
  return { start, lines: all.slice(start, next === -1 ? undefined : next) }
}

const fail = (name, message, output) => [{ name, passed: false, message, output }]

/**
 * judge() for a task that is only types. On top of its spec:
 * - tools: the types the task asks for; each missing one is said once, before anything compiles
 * - builtIn: names of TypeScript's own types that do the same job, not accepted in the task
 */
export async function judgeTool(t, id, { tools, builtIn = [], ...spec }) {
  const code = await taskCode(t, spec.task)
  if (code) {
    const missing = tools.find((name) => !new RegExp(`\\btype\\s+${name}\\b`).test(code.lines.join('\n')))
    if (missing) {
      return fail(
        `${missing} is written`,
        `There is no type called ${missing} under // Task ${spec.task} yet. Write it there, above the lines that use it, starting with export type ${missing}.`
      )
    }
    const used = code.lines.flatMap((line, i) => {
      const name = builtIn.find((one) => new RegExp(`(?:^|[^\\w$.])${one}\\s*<`).test(line))
      return name ? [{ name, line: code.start + i + 1 }] : []
    })
    if (used.length) {
      const { name } = used[0]
      return fail(
        `${tools[0]} is your own`,
        `${name} is TypeScript's own type for this very job, so the work is still done by somebody else. This task is about building it: write what ${tools[0]} does yourself, without ${name}.`,
        used.map((u) => `line ${u.line}: ${u.name}`).join('\n')
      )
    }
  }
  return judge(t, {
    file: FILE,
    // `as` in a mapped type renames or drops a property. There are no values here to cast.
    casts: true,
    uses: `grader/types/${id}.uses.ts`,
    misuse: `grader/types/${id}.misuse.ts`,
    swaps: { '.grader/same.ts': 'grader/types/same.ts' },
    ...spec
  })
}
