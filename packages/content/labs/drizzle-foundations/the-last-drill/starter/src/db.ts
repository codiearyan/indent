import { DatabaseSync } from 'node:sqlite'
import { drizzle } from 'drizzle-orm/node-sqlite'
import { relations } from './relations.ts'

// The library's database is one file. Everything that reads or writes it goes through db.
export const db = drizzle({ client: new DatabaseSync('library.db'), relations })
