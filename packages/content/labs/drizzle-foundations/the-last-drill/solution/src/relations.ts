import { defineRelations } from 'drizzle-orm'
import * as schema from './schema.ts'

export const relations = defineRelations(schema, (r) => ({
  tools: { loans: r.many.loans() },
  members: { loans: r.many.loans() },
  loans: {
    tool: r.one.tools({ from: r.loans.toolId, to: r.tools.id, optional: false }),
    member: r.one.members({ from: r.loans.memberId, to: r.members.id, optional: false })
  }
}))
