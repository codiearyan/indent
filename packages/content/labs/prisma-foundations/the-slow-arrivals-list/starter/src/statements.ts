// Counts what the database is asked, for the demo. Prisma calls it before it sends a statement.
import type { SqlMiddleware } from '@prisma/orm-postgres/family-runtime'

let sent = 0

export const countStatements: SqlMiddleware = {
  name: 'count-statements',
  familyId: 'sql',
  async beforeEncode() {
    sent += 1
  }
}

/** How many statements were sent since the last time you asked. */
export function statementsSent() {
  const count = sent
  sent = 0
  return count
}
