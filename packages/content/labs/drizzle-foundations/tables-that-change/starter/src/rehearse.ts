// What the demo uses to run your migrations one at a time. There is nothing to change here.
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { migrate } from 'drizzle-orm/node-sqlite/migrator'
import { cards } from './cards.ts'
import { db } from './db.ts'

const library = db.$client

export const migrations = existsSync('drizzle')
  ? readdirSync('drizzle')
      .filter((name) => existsSync(join('drizzle', name, 'migration.sql')))
      .sort()
  : []

/** Runs one migration on library.db, the way drizzle-kit migrate would. */
export function run(name: string): void {
  const only = mkdtempSync(join(tmpdir(), 'larkrise-'))
  try {
    cpSync(join('drizzle', name), join(only, name), { recursive: true })
    migrate(db, { migrationsFolder: only })
  } finally {
    rmSync(only, { recursive: true, force: true })
  }
}

export function fillInCards(): void {
  const add = library.prepare(
    "INSERT INTO tools (name, kind, depositPence, addedOn) VALUES (?, ?, ?, '2026-05-02')"
  )
  for (const card of cards) add.run(card.name, card.kind, card.depositPence)
}

export const hasShelves = (): boolean =>
  library.prepare("SELECT 1 FROM pragma_table_info('tools') WHERE name = 'shelf'").all().length > 0

export function putAway(name: string, shelf: string): void {
  library.prepare('UPDATE tools SET shelf = ? WHERE name = ?').run(shelf, name)
}

export function printTools(): void {
  const columns = hasShelves() ? 'name, kind, shelf' : 'name, kind'
  console.table(library.prepare(`SELECT ${columns} FROM tools ORDER BY id`).all())
}
