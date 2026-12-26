// Task 1: no change here, make the first migration from this table
// Task 2: add the column shelf, then make a migration for it
// Task 3: no change here, write the SQL of a migration yourself
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const tools = sqliteTable('tools', {
  id: integer().primaryKey(),
  name: text().notNull(),
  kind: text({ enum: ['hand', 'power', 'garden'] }).notNull(),
  depositPence: integer().notNull(),
  working: integer({ mode: 'boolean' }).notNull().default(true),
  note: text(),
  addedOn: text()
    .notNull()
    .$defaultFn(() => new Date().toISOString().slice(0, 10)),
  // Task 2: the shelf a tool stands on.
  shelf: text().notNull().default('unsorted')
})

export type Tool = typeof tools.$inferSelect
export type NewTool = typeof tools.$inferInsert
