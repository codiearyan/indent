#!/usr/bin/env node
// Prisma's own package brings its cloud commands along, which are bigger than all the other repo
// tools together. This runs the same ORM commands from @prisma/orm-toolchain, and gives the ones
// that connect the database of the workspace. runtime/prisma.tgz is this folder packed; see
// "Repo tools" in AGENTS.md.
import { runOrmBin } from '@prisma/orm-toolchain/cli'

process.env.PRISMA_DISABLE_TELEMETRY = '1'

const args = process.argv.slice(2)
const connects =
  (args[0] === 'db' || /^migration (status|log)$/.test(args.slice(0, 2).join(' '))) &&
  !args.some((arg) => arg === '--help' || arg === '-h')

if (!process.env.DATABASE_URL) {
  // prisma.config.ts reads the address for every command; most never use it.
  process.env.DATABASE_URL = connects
    ? await (await import('./local-database.mjs')).localDatabase()
    : 'postgres://127.0.0.1/postgres'
}
await runOrmBin()
