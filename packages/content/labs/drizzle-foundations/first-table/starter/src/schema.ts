// Task 1: describe the rest of the tools table
// Task 3: the type of one tool
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Task 1: each tool also has a name, a kind and a depositPence.
export const tools = sqliteTable('tools', {
  id: integer().primaryKey()
})

// Task 3: take this type from the table.
export type Tool = unknown
