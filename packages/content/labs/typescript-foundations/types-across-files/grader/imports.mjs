// Judges a task of a file whose imports sit at the top, or anywhere else a learner or an editor put
// them. `judge` looks at the lines of one task, so the imports the task needs are moved onto its
// `// Task N` line, where no line number changes, and the others are blanked: a slip in the import
// of one task never fails the next.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { judge } from '../../grading.mjs'

const COMMENTS = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g
const IMPORT = /^[ \t]*import\s+([\w{*][^'"`;]*?)\bfrom\s*(['"])([^'"\n]*)\2[ \t]*;?/gm
const blank = (text) => text.replace(/[^\n]/g, ' ')
const fail = (name, message, output) => ({ name, passed: false, message, output })

function readImports(code) {
  return [...code.matchAll(IMPORT)].map((m) => {
    const names = (/\{([^}]*)\}/.exec(m[1])?.[1] ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [, type, name, renamed] = /^(type\s+)?([\w$]+)(\s+as\s+[\w$]+)?/.exec(part) ?? []
        return { name, type: Boolean(type), renamed: Boolean(renamed) }
      })
    return {
      at: m.index,
      length: m[0].length,
      text: m[0].trim().replace(/\s+/g, ' '),
      type: /^type\s*[{*\w]/.test(m[1]) && !/^type\s+from/.test(m[1]),
      clause: m[1],
      names,
      path: m[3]
    }
  })
}

/** What is wrong with the way `need` gets into the file, or null. */
function importProblem(imports, need, file) {
  const here = file.replace('src/', '')
  const there = need.from.replace('./', '')
  const title = `${here} imports ${need.name} from ${there}`
  const found = imports.find((i) => i.names.some((n) => n.name === need.name))
  if (!found) {
    const loose = imports.find((i) => new RegExp(`\\b${need.name}\\b`).test(i.clause))
    return loose
      ? fail(
          title,
          `This import names ${need.name} without curly braces around it. A name that a file shares with export goes between curly braces in the import.`,
          loose.text
        )
      : fail(
          title,
          `Check cannot find an import of ${need.name} in ${here}. ${need.name} is written in ${there}: import it at the top of the file instead of writing it again here.`
        )
  }
  const { path } = found
  if (path !== need.from) {
    const bare = path.replace(/^\.\//, '')
    const stem = there.replace('.ts', '')
    return fail(
      title,
      !/^\.\.?\//.test(path)
        ? `'${path}' does not start with ./, so the compiler and Node look for a package of that name, not for a file beside ${here}.`
        : bare === stem
          ? `'${path}' has no ending. Node finds a file only by its whole name.`
          : new RegExp(`^${stem}\\.[cm]?js$`).test(bare)
            ? `'${path}' names a file that is not there: the file beside ${here} has another ending. The compiler lets this one through, and Node stops on it when the import is of something that runs.`
            : `'${path}' does not lead to ${there}, which is in the same folder as ${here}.`,
      found.text
    )
  }
  const named = found.names.find((n) => n.name === need.name)
  if (named.renamed) {
    return fail(
      title,
      `This import gives ${need.name} another name. Keep the name it has in ${there}, so both files talk about the same thing.`,
      found.text
    )
  }
  const type = found.type || named.type
  if (need.type && !type) {
    return fail(
      title,
      `This imports ${need.name} as if it were a value. Types are gone by the time Node runs the file, so Node finds no ${need.name} in ${there} and stops. The import has to say that it is a type.`,
      found.text
    )
  }
  if (!need.type && type) {
    return fail(
      title,
      `This import says ${need.name} is a type, so Node erases it. ${need.name} is a function, and it has to be there when the file runs.`,
      found.text
    )
  }
  return null
}

/**
 * `judge` for one task of `spec.file`. `needs` lists what the task imports: { name, from, type }.
 * With `given`, a line of Check's own, the import comes from there and the learner's is not judged,
 * because it belongs to another task.
 */
export async function judgeWithImports(t, { needs, ...spec }) {
  const text = await readFile(join(t.workspace, spec.file), 'utf8')
  const code = text.replace(COMMENTS, blank)
  const imports = readImports(code)

  let moved = text
  for (const i of imports) {
    moved = moved.slice(0, i.at) + blank(text.slice(i.at, i.at + i.length)) + moved.slice(i.at + i.length)
  }
  const own = needs.filter((n) => !n.given)
  const used = new Set(
    own.flatMap((n) => imports.filter((i) => i.names.some((x) => x.name === n.name)).map((i) => i.text))
  )
  const lines = [...needs.filter((n) => n.given).map((n) => n.given), ...used].join('; ')
  moved = moved.replace(
    new RegExp(`^([ \\t]*)//+[ \\t]*(task[ \\t]*${spec.task})\\b.*$`, 'im'),
    (_, space, mark) => `${space}/* ${mark} */ ${lines}`
  )
  const workspace = await t.sandbox()
  await writeFile(join(workspace, spec.file), moved)
  const judged = () => judge({ ...t, workspace }, spec)

  const stub = (spec.results ?? []).some((name) =>
    new RegExp(`\\bfunction\\s+${name}\\s*\\(\\s*\\)\\s*\\{\\s*\\}`).test(code)
  )
  if (stub) return judged()

  const here = spec.file.replace('src/', '')
  if (needs.some((n) => n.name === 'Order') && /(?:^|[^\w$.])(?:type\s+Order\s*[=<]|interface\s+Order\b)/m.test(code)) {
    return [
      fail(
        `${here} has no copy of Order`,
        `${here} declares a type called Order of its own. A copy drifts away from the one in order.ts, which is how the two files came to disagree. Take it out and import the one in order.ts.`
      )
    ]
  }
  const problem = own.map((need) => importProblem(imports, need, spec.file)).find(Boolean)
  return problem ? [problem] : judged()
}
