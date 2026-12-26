// Runs the learner's migrations the way the campsite would: on a database that already has the
// tables of this issue's starter.
import { readFile } from 'node:fs/promises'
import { fail, prisma, sandbox } from './checks-lib.mjs'

export async function migrated(t) {
  const dir = await sandbox(t)
  const before = JSON.parse(
    await readFile(t.chapterPath('starter/src/prisma/contract.json'), 'utf8')
  )
  const reached = await prisma(
    t,
    dir,
    'db',
    'migrate',
    '--to',
    before.storage.storageHash,
    '--quiet'
  )
  if (!reached.ok) {
    return {
      problem: fail(
        'The migrations of the campsite are still there',
        "The database at Skylark got its tables from the migrations that came with this issue. Prisma cannot run them from your migrations folder any more, so it cannot get from Skylark's tables to yours. Leave those folders as they were and plan a new one after them.",
        reached.output
      )
    }
  }
  const { ok, output } = await prisma(t, dir, 'db', 'migrate', '--quiet')
  if (!ok) {
    return {
      problem: fail(
        'Your migration runs',
        /PATH_UNREACHABLE/.test(output)
          ? 'The contract has changed, but no migration in the migrations folder leads to it. The database at Skylark only changes when a migration runs, so plan one from the contract as it is now.'
          : 'Prisma could not bring a database with the tables of this issue up to your contract. Read what it says below.',
        output
      )
    }
  }
  return { dir }
}
