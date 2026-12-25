// Task 2: who has what, right now
// Task 3: how often each tool was lent
import { asc, count, desc, eq, isNull } from 'drizzle-orm'
import { db } from './db.ts'
import { loans, members, tools } from './schema.ts'

// Task 2
export async function toolsOut() {
  return db
    .select({ tool: tools.name, member: members.name, dueOn: loans.dueOn })
    .from(loans)
    .innerJoin(tools, eq(loans.toolId, tools.id))
    .innerJoin(members, eq(loans.memberId, members.id))
    .where(isNull(loans.returnedOn))
    .orderBy(asc(loans.dueOn))
}

// Task 3
export async function loanCounts() {
  return db
    .select({ tool: tools.name, times: count(loans.id) })
    .from(tools)
    .leftJoin(loans, eq(loans.toolId, tools.id))
    .groupBy(tools.id)
    .orderBy(desc(count(loans.id)), asc(tools.name))
}
