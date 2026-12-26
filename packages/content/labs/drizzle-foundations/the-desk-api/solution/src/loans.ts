// Task 3: takeBack
import { and, eq, isNull } from 'drizzle-orm'
import { db } from './db.ts'
import { brokenRule, UNIQUE } from './errors.ts'
import { loans, tools, type Loan } from './schema.ts'

/** Lends one tool. The error of a tool or a member that is not there goes on to the caller. */
export async function lend(wish: {
  toolId: number
  memberId: number
  on: string
  dueOn: string
}): Promise<{ loan: Loan } | { problem: 'out' | 'broken' }> {
  const { toolId, memberId, on, dueOn } = wish
  const [tool] = await db.select().from(tools).where(eq(tools.id, toolId))
  if (tool && !tool.working) return { problem: 'broken' }
  try {
    const [loan] = await db
      .insert(loans)
      .values({ toolId, memberId, lentOn: on, dueOn })
      .returning()
    return { loan }
  } catch (error) {
    if (brokenRule(error) === UNIQUE) return { problem: 'out' }
    throw error
  }
}

// Task 3
export async function takeBack(
  id: number,
  on: string
): Promise<{ loan: Loan } | { problem: 'not_found' | 'already_returned' }> {
  const [loan] = await db
    .update(loans)
    .set({ returnedOn: on })
    .where(and(eq(loans.id, id), isNull(loans.returnedOn)))
    .returning()
  if (loan) return { loan }
  const [known] = await db.select().from(loans).where(eq(loans.id, id))
  return { problem: known ? 'already_returned' : 'not_found' }
}
