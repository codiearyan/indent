import { DatabaseSync } from 'node:sqlite'
import { drizzle } from 'drizzle-orm/node-sqlite'

// The library's database is one file. Everything that reads or writes it goes through db.
// Task 1: db does not know your relations yet.
export const db = drizzle({ client: new DatabaseSync('library.db') })
