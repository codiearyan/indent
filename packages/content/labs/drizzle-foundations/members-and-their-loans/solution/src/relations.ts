// Task 1: how members, loans and tools belong together
import { defineRelations } from 'drizzle-orm'
import * as schema from './schema.ts'

// Task 1: loans of a member, member and tool of a loan, loans of a tool.
export const relations = defineRelations(schema, (r) => ({
  members: {
    loans: r.many.loans()
  },
  tools: {
    loans: r.many.loans()
  },
  loans: {
    member: r.one.members({ from: r.loans.memberId, to: r.members.id, optional: false }),
    tool: r.one.tools({ from: r.loans.toolId, to: r.tools.id, optional: false })
  }
}))
