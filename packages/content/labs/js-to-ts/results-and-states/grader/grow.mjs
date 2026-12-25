// `grow` of judge() adds a member to a type of the shared lines. Here the learner writes the type
// under the task itself, so this does the same there.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const NAME = 'A forgotten event is a compile error'
const DECLARATION = /(\btype\s+TelescopeEvent\s*=)(\s*)\|?/

/** Whether the compiler refuses a line of Task 4 once TelescopeEvent has one event more. */
export async function forgottenEvent(t, file) {
  const source = await readFile(join(t.workspace, file), 'utf8')
  const grown = source.replace(DECLARATION, "$1 { kind: 'close-lid' } |$2")
  const dir = await t.sandbox()
  await writeFile(join(dir, file), grown)
  const { passed, output } = await t.typecheck(dir, [file])
  const start = source.split('\n').findIndex((line) => /^\s*\/[/*]+\s*task\s*4\b/i.test(line))
  const lines = [...output.matchAll(/^[^\n(]*\((\d+),\d+\): error /gm)].map((m) => Number(m[1]))
  if (!passed && lines.length === 0) {
    return { name: NAME, passed: false, message: 'The compiler could not run. Try Check again.', output }
  }
  if (grown !== source && lines.some((line) => line > start)) return { name: NAME, passed: true }
  return {
    name: NAME,
    passed: false,
    message:
      "Check added an event to your TelescopeEvent that next knows nothing about, and the compiler had nothing to say. Somewhere in next there is a line that takes every event you did not name. Give each event a place of its own, so that a forgotten one leaves a hole the compiler can see.",
    output: "TelescopeEvent with one more kind of event: { kind: 'close-lid' }"
  }
}
