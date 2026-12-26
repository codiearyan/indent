// npm run undo: throws your newest migration away and empties the database, so you can correct the
// contract and plan again. The next npx prisma db migrate makes every table once more.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { emptyLocalDatabase } from 'prisma/local-database'

const FOLDER = 'migrations/app'
// These came with the issue, and the database at Skylark has them already.
const GIVEN = 4
const prisma = fileURLToPath(new URL('./cli.mjs', import.meta.resolve('prisma/package.json')))

const newest = readdirSync(FOLDER)
  .filter((name) => /^\d/.test(name))
  .map((name) => ({ name, ...JSON.parse(readFileSync(`${FOLDER}/${name}/migration.json`, 'utf8')) }))
  .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  .slice(GIVEN)
  .at(-1)

if (!newest) {
  console.log('There is no migration of your own to throw away. The ones that came with this issue stay.')
} else {
  // The next plan starts from where this one started.
  const args = [prisma, 'migration', 'ref', 'set', 'db', newest.from]
  const { status, stderr } = spawnSync(process.execPath, args, { encoding: 'utf8' })
  if (status !== 0) throw new Error(stderr)
  rmSync(`${FOLDER}/${newest.name}`, { recursive: true })
  emptyLocalDatabase()
  console.log(`Threw away ${newest.name}. Correct the contract, then emit, plan and migrate again.`)
}
