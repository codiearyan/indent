// npm run undo: throws your newest migration away and empties the database, so you can correct the
// contract and plan again. npm run setup makes the database after that.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const FOLDER = 'migrations/app'
const prisma = fileURLToPath(new URL('./cli.mjs', import.meta.resolve('prisma/package.json')))

const newest = readdirSync(FOLDER)
  .filter((name) => /^\d/.test(name))
  .map((name) => ({ name, ...JSON.parse(readFileSync(`${FOLDER}/${name}/migration.json`, 'utf8')) }))
  .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  .at(-1)

if (newest?.from) {
  // The next plan starts from where this one started.
  const args = [prisma, 'migration', 'ref', 'set', 'db', newest.from]
  const { status, stderr } = spawnSync(process.execPath, args, { encoding: 'utf8' })
  if (status !== 0) throw new Error(stderr)
  rmSync(`${FOLDER}/${newest.name}`, { recursive: true })
  rmSync('.indent/database', { recursive: true, force: true })
  console.log(`Threw away ${newest.name}. The database is empty until you run npm run setup.`)
}
