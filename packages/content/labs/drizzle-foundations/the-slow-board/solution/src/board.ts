// Task 1: the board, with the same few statements however many tools there are
// Task 2: who is late, counted and added up by the database
// Task 3 is in src/schema.ts
import { and, asc, count, desc, eq, isNull, lt, sum } from 'drizzle-orm'
import { db } from './db.ts'
import { loans, members, tools } from './schema.ts'

export type BoardRow = { name: string; borrower: string | null; dueOn: string | null }

// Task 1
export async function board(): Promise<BoardRow[]> {
  return db
    .select({ name: tools.name, borrower: members.name, dueOn: loans.dueOn })
    .from(tools)
    .leftJoin(loans, and(eq(loans.toolId, tools.id), isNull(loans.returnedOn)))
    .leftJoin(members, eq(members.id, loans.memberId))
    .orderBy(asc(tools.name))
}

// Task 2
export async function overdueByMember(today: string) {
  return db
    .select({
      member: members.name,
      late: count(),
      depositPence: sum(tools.depositPence).mapWith(Number)
    })
    .from(loans)
    .innerJoin(tools, eq(tools.id, loans.toolId))
    .innerJoin(members, eq(members.id, loans.memberId))
    .where(and(isNull(loans.returnedOn), lt(loans.dueOn, today)))
    .groupBy(members.id)
    .orderBy(desc(count()), asc(members.name))
}
