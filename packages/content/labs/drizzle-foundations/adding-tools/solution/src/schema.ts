// Task 1: three more columns for the tools table
// Task 2: the type of a tool that is about to be added
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const tools = sqliteTable('tools', {
  id: integer().primaryKey(),
  name: text().notNull(),
  kind: text({ enum: ['hand', 'power', 'garden'] }).notNull(),
  depositPence: integer().notNull(),
  // Task 1: working, note and addedOn.
  working: integer({ mode: 'boolean' }).notNull().default(true),
  note: text(),
  addedOn: text()
    .notNull()
    .$defaultFn(() => new Date().toISOString().slice(0, 10))
})

export type Tool = typeof tools.$inferSelect

// Task 2: take this type from the table.
export type NewTool = typeof tools.$inferInsert
