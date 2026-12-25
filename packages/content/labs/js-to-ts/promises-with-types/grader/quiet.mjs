// The demo lines of this issue wait at the top level of the file, so a promise that never ends, or
// one that fails, would stop the file before Check has a function to call. Check runs a copy of the
// file without those lines, and the case about the mistake gets to say what is wrong.
import { readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'

const STUB = /^export function \w+\(\) \{\}\n/m

const blank = (text) => text.replace(/[^\n]/g, '')

/** What the starter has under the empty function of each task: its demo lines. */
const demos = (starter) =>
  starter
    .split(/^(?=\/\/ Task \d)/m)
    .slice(1)
    .map((section) => section.split(STUB)[1].trim())

function withoutDemos(text, starter) {
  const kept = demos(starter).reduce((rest, demo) => rest.replace(demo, blank), text)
  return kept.replace(/^(?:console\.log\(.*\)|await sleep\(.*\));?$/gm, blank)
}

/** `t`, with calls that run `file` without its demo lines. */
export const quiet = (t, file) => ({
  ...t,
  async call(dir, driver, how, [, ...args], options) {
    const [text, starter] = await Promise.all([
      readFile(join(dir, file), 'utf8'),
      readFile(t.chapterPath(`starter/${file}`), 'utf8')
    ])
    const copy = `${dirname(file)}/${args.join('-')}.${basename(file)}`
    await writeFile(join(dir, copy), withoutDemos(text, starter))
    return t.call(dir, driver, how, [copy, ...args], options)
  }
})
