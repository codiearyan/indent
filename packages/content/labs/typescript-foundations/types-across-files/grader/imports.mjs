// Judges a task of a file whose imports sit at the top, or anywhere else a learner or an editor put
// them. `judge` looks at the lines of one task, so the imports the task needs are moved onto its
// `// Task N` line, where no line number changes, and the others are blanked: a slip in the import
// of one task never fails the next. A plain constant put under the imports moves along.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { judge } from '../../grading.mjs'

const COMMENTS = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g
const IMPORT = /(?<=^|;)[ \t]*import\s+([\w{*][^'"`;]*?)\bfrom\s*(['"])([^'"\n]*)\2[ \t]*;?/gm
const CONSTANT = /^const [\w$]+(?:: *\w+)? *= *(?:[\w.]+|'[^'\n]*'|"[^"\n]*") *;?$/gm
const TODAY = /^(const today) *: *(?:readonly +)?(?:Order\[\]|Array<Order>)/m
const blank = (text) => text.replace(/[^\n]/g, ' ')
const fail = (name, message, output) => ({ name, passed: false, message, output })

function readImports(code) {
  return [...code.matchAll(IMPORT)].map((m) => {
    const names = (/\{([^}]*)\}/.exec(m[1])?.[1] ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [, type, name] = /^(type\s+)?([\w$]+)/.exec(part) ?? []
        return { name, type: Boolean(type) }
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
function importProblem(code, imports, need, file) {
  const here = file.replace('src/', '')
  const there = need.from.replace('./', '')
  const title = `${here} imports ${need.name} from ${there}`
  const found = imports.find((i) => i.names.some((n) => n.name === need.name))
  if (!found) {
    const loose = imports.find((i) => new RegExp(`\\b${need.name}\\b`).test(i.clause))
    if (loose) {
      return fail(
        title,
        `This import names ${need.name} without curly braces around it. A name that a file shares with export goes between curly braces in the import.`,
        loose.text
      )
    }
    const other = imports.find((i) => i.path === need.from && i.names.length > 0)
    if (other) {
      return fail(
        title,
        `This import takes other names from ${there}, and not ${need.name}. Compare the spelling with the name in the task: a capital letter makes it another name.`,
        other.text
      )
    }
    const unread = code
      .replace(IMPORT, blank)
      .split('\n')
      .find((line) => /^\s*import\b/.test(line) && new RegExp(`\\b${need.name}`, 'i').test(line))
    return unread
      ? fail(
          title,
          `This line starts as an import, but something in it is missing or out of place, so neither the compiler nor Node can read it. Compare it with the imports in the lesson, one sign at a time.`,
          unread.trim()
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

const allPassed = (details) => details.every((d) => d.passed)

/**
 * `judge` for one task of `spec.file`. `needs` lists what the task imports: { name, from, type }.
 * With `given`, a line of Check's own steps in for an import that is not right yet, because it
 * belongs to another task.
 */
export async function judgeWithImports(t, { needs, ...spec }) {
  const text = await readFile(join(t.workspace, spec.file), 'utf8')
  const code = text.replace(COMMENTS, blank)
  const imports = readImports(code)
  const wrong = new Map(needs.map((n) => [n, importProblem(code, imports, n, spec.file)]))

  const first = /^[ \t]*\/\/+[ \t]*task[ \t]*(\d+)\b/im.exec(text)
  const top = first?.index ?? 0
  const constants = [...code.slice(0, top).matchAll(CONSTANT)]
  let rest = text.replace(TODAY, (all, name) => name.padEnd(all.length))
  for (const [at, length] of [
    ...imports.map((i) => [i.at, i.length]),
    ...constants.map((m) => [m.index, m[0].length])
  ]) {
    rest = rest.slice(0, at) + blank(rest.slice(at, at + length)) + rest.slice(at + length)
  }

  const judged = async (lines) => {
    const moved = [...lines, ...constants.map((m) => m[0].replace(/;$/, ''))].join('; ')
    const workspace = await t.sandbox()
    await writeFile(
      join(workspace, spec.file),
      rest.replace(
        new RegExp(`^([ \\t]*)//+[ \\t]*(task[ \\t]*${spec.task})\\b.*$`, 'im'),
        (_, space, mark) => `${space}/* ${mark} */ ${moved}`
      )
    )
    const details = await judge({ ...t, workspace }, spec)
    return details.flatMap((d) => {
      // judge calls the first task of a file Task 1, and these files start with another.
      if (d.name.startsWith('The shared lines')) {
        return { ...d, message: d.message?.replace('// Task 1', `// Task ${first?.[1] ?? 1}`) }
      }
      // The `as` of an import gives a name, and is not the one that silences the compiler.
      if (d.name.endsWith('uses real types')) {
        const output = d.output.split('\n').filter((line) => !/: \/\* task/i.test(line))
        return output.length ? { ...d, output: output.join('\n') } : []
      }
      return d
    })
  }
  const needed = needs.flatMap((n) =>
    wrong.get(n) && n.given
      ? [n.given]
      : imports.filter((i) => i.names.some((x) => x.name === n.name)).map((i) => i.text)
  )
  const stub = (spec.results ?? []).some((name) =>
    new RegExp(`\\bfunction\\s+${name}\\s*\\(\\s*\\)\\s*\\{\\s*\\}`).test(code)
  )
  if (stub) return judged([...new Set(needed)])

  const here = spec.file.replace('src/', '')
  if (/(?:^|[^\w$.])(?:type\s+Order\s*[=<]|interface\s+Order\b)/m.test(code)) {
    return [
      fail(
        `${here} has no copy of Order`,
        `${here} declares a type called Order of its own. A copy drifts away from the one in order.ts, which is how the two files came to disagree. Take it out and import the one in order.ts.`
      )
    ]
  }
  const problem = needs.filter((n) => !n.given).map((n) => wrong.get(n)).find(Boolean)
  const details = problem ? [problem] : await judged([...new Set(needed)])
  const unusual = problem || imports.some((i) => i.names.length === 0)
  if (allPassed(details) || !unusual) return details
  // Another way to import, such as `import * as`, is right when everything works with it as it is.
  const asWritten = await judged([...new Set(imports.map((i) => i.text))])
  return allPassed(asWritten) ? asWritten : details
}
