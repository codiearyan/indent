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
    .$defaultFn(() => new Date().toISOString().slice(0, 10))
})

export type Tool = typeof tools.$inferSelect
export type NewTool = typeof tools.$inferInsert
