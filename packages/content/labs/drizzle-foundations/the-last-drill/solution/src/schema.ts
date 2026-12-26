// Task 1: no two members with the same e-mail
// Task 2: no tool with two open loans
import { isNull } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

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

export const members = sqliteTable(
  'members',
  {
    id: integer().primaryKey(),
    name: text().notNull(),
    email: text().notNull(),
    joinedOn: text().notNull()
  },
  (table) => [uniqueIndex('members_email').on(table.email)]
)

export const loans = sqliteTable(
  'loans',
  {
    id: integer().primaryKey(),
    toolId: integer()
      .notNull()
      .references(() => tools.id),
    memberId: integer()
      .notNull()
      .references(() => members.id),
    lentOn: text().notNull(),
    dueOn: text().notNull(),
    // Empty while the tool is out.
    returnedOn: text()
  },
  (table) => [
    index('loans_by_tool').on(table.toolId),
    uniqueIndex('one_open_loan').on(table.toolId).where(isNull(table.returnedOn))
  ]
)

export type Tool = typeof tools.$inferSelect
export type Member = typeof members.$inferSelect
export type Loan = typeof loans.$inferSelect
