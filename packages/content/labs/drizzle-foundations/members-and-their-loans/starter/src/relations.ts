// Task 1: how members, loans and tools belong together
import { defineRelations } from 'drizzle-orm'
import * as schema from './schema.ts'

// Task 1: loans of a member, member and tool of a loan, loans of a tool.
export const relations = defineRelations(schema, (r) => ({}))
