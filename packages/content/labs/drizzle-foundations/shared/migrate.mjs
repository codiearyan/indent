// Brings a database to the learner's migrations the way the library's own computer would: the
// migrations the issue starts with, then rows, then whatever the learner added.
import { cp, readdir, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fail, inspect, kit, sandbox } from './checks-lib.mjs'

const folders = async (dir) =>
  (await readdir(join(dir, 'drizzle'), { withFileTypes: true }).catch(() => []))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)

// Stack lines of the tools say nothing to a learner and push the real reason out of sight.
const short = (output) =>
  output
    .split('\n')
    .filter((line) => !/^\s+at /.test(line))
    .join('\n')
const text = async (file) =>
  (await readFile(file, 'utf8').catch(() => '')).replaceAll('\r\n', '\n').trim()

/** `{ dir }` with a migrated library.db that kept `rows`, or `{ problem }` with a list of results. */
export async function migrated(t, rows) {
  const given = t.chapterPath('starter/drizzle')
  for (const name of await folders(t.chapterPath('starter'))) {
    const [theirs, ours] = await Promise.all(
      [join(t.workspace, 'drizzle'), given].map((at) => text(join(at, name, 'migration.sql')))
    )
    if (theirs !== ours) {
      return {
        problem: fail(
          'The old migrations are as they were',
          `drizzle/${name} was changed or is gone. The library ran it long ago and will never run it again, so a change in it arrives nowhere. Put it back as it was and leave the new work to a new migration.`,
          `drizzle/${name}/migration.sql now:\n${theirs || '(empty or missing)'}`
        )
      }
    }
  }
  const dir = await sandbox(t)
  const drizzle = join(dir, 'drizzle')
  await rm(drizzle, { recursive: true, force: true })
  await cp(given, drizzle, { recursive: true })
  const before = await kit(t, dir, 'migrate')
  if (!before.ok) {
    return {
      problem: fail(
        'drizzle-kit runs in your workspace',
        'drizzle-kit could not run the migrations this issue started with. Look at drizzle.config.ts and at src/schema.ts.',
        before.output
      )
    }
  }
  inspect(dir, (db) => db.exec(rows))
  await rm(drizzle, { recursive: true, force: true })
  await cp(join(t.workspace, 'drizzle'), drizzle, { recursive: true, force: true }).catch(() => {})
  const after = await kit(t, dir, 'migrate')
  if (!after.ok) {
    return {
      problem: fail(
        'The migrations run on a library with loans in it',
        /FOREIGN KEY/.test(after.output)
          ? 'Your migration takes a table away and builds it again, and the database refuses, because loans point at its rows. Open the migration.sql drizzle-kit wrote: the lesson has a way to say the same without a new table.'
          : /UNIQUE/.test(after.output)
            ? 'The check has a library with tools, members and loans in it, and your migration fails there: it forbids rows that library already has. The same tool is lent many times, once it is back.'
            : 'The check has a library with tools, members and loans in it, and your migration fails there. Read what the database says below.',
        short(after.output)
      )
    }
  }
  const known = await folders(dir)
  const again = await kit(t, dir, 'generate', '--name', 'check')
  const fresh = (await folders(dir)).filter((name) => !known.includes(name))
  if (!again.ok || fresh.length > 0) {
    return {
      problem: fail(
        'Every change in schema.ts has a migration',
        'src/schema.ts and the drizzle folder do not say the same yet. The file describes something that no migration makes, so the library would never get it.',
        `drizzle-kit generate still has something to write:\n${again.output}`
      )
    }
  }
  return { dir }
}
