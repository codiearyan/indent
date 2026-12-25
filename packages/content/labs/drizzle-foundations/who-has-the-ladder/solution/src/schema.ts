// Task 1: describe the loans table, then make a migration for it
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
  shelf: text().notNull().default('unsorted')
})

export const members = sqliteTable('members', {
  id: integer().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  joinedOn: text().notNull()
})

// Task 1: a loan also has a toolId, a memberId, lentOn, dueOn and returnedOn.
export const loans = sqliteTable('loans', {
  id: integer().primaryKey(),
  toolId: integer()
    .notNull()
    .references(() => tools.id),
  memberId: integer()
    .notNull()
    .references(() => members.id),
  lentOn: text().notNull(),
  dueOn: text().notNull(),
  returnedOn: text()
})

export type Tool = typeof tools.$inferSelect
export type NewTool = typeof tools.$inferInsert
export type Member = typeof members.$inferSelect
export type Loan = typeof loans.$inferSelect
