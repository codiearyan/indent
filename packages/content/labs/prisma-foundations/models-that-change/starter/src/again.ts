// npm run setup: starts the database over. It becomes the one of this morning, with the diary in it,
// and then every migration you have runs on those rows, oldest first.
// npm run undo: the same, but first it throws your newest migration away.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { emptyLocalDatabase } from 'prisma/local-database'

const FOLDER = 'migrations/app'
const prisma = fileURLToPath(new URL('./cli.mjs', import.meta.resolve('prisma/package.json')))

function run(...args: string[]) {
  const { status, stderr } = spawnSync(process.execPath, args, { encoding: 'utf8' })
  if (status === 0) return
  const why = stderr.split('\n').filter((line) => /^✘ \[|^\s+why:/.test(line))
  console.error(`Stopped at ${args.at(-1)}:\n${why.join('\n') || stderr}`)
  process.exit(1)
}

const created = (name: string): string =>
  JSON.parse(readFileSync(`${FOLDER}/${name}/migration.json`, 'utf8')).createdAt

let migrations: string[] = []
try {
  migrations = readdirSync(FOLDER)
    .filter((name) => /^\d/.test(name))
    .sort((a, b) => created(a).localeCompare(created(b)))
} catch {
  // No migration was planned yet.
}

if (process.argv.includes('--undo')) {
  const newest = migrations.pop()
  if (newest) {
    rmSync(`${FOLDER}/${newest}`, { recursive: true })
    console.log(`Threw away ${newest}.`)
  }
}

emptyLocalDatabase()
if (migrations.length === 0) {
  rmSync(`${FOLDER}/refs`, { recursive: true, force: true })
  console.log('The database is empty, and there is no migration to run on it.')
}
for (const [i, name] of migrations.entries()) {
  run(prisma, 'db', 'migrate', '--to', name)
  console.log(`Applied ${name}.`)
  if (i === 0) {
    run('src/seed.ts')
    console.log('Put the diary in.')
  }
}
