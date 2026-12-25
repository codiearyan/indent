// Task 2: lend one tool, or say why not
// Task 3: lend several tools, all of them or none
import { eq } from 'drizzle-orm'
import { db } from './db.ts'
import { brokenRule, UNIQUE } from './errors.ts'
import { loans, tools, type Loan } from './schema.ts'

export type Problem = 'out' | 'broken'

type Wish = { toolId: number; memberId: number; on: string; dueOn: string }

// Runs on db for one tool, and on the transaction for several.
function lendOne(
  at: Pick<typeof db, 'select' | 'insert'>,
  { toolId, memberId, on, dueOn }: Wish
): { loan: Loan } | { problem: Problem } {
  const tool = at.select().from(tools).where(eq(tools.id, toolId)).get()
  if (tool && !tool.working) return { problem: 'broken' }
  try {
    const loan = at.insert(loans).values({ toolId, memberId, lentOn: on, dueOn }).returning().get()
    return { loan }
  } catch (error) {
    if (brokenRule(error) === UNIQUE) return { problem: 'out' }
    throw error
  }
}

// Task 2
export async function lend(wish: Wish): Promise<{ loan: Loan } | { problem: Problem }> {
  return lendOne(db, wish)
}

// Task 3
export async function lendAll({
  memberId,
  toolIds,
  on,
  dueOn
}: {
  memberId: number
  toolIds: number[]
  on: string
  dueOn: string
}): Promise<{ loans: Loan[] } | { problem: Problem; toolId: number }> {
  let refused: { problem: Problem; toolId: number } | undefined
  try {
    return db.transaction((tx) => {
      const lent: Loan[] = []
      for (const toolId of toolIds) {
        const answer = lendOne(tx, { toolId, memberId, on, dueOn })
        if ('problem' in answer) {
          refused = { problem: answer.problem, toolId }
          // Leaving with an error is what undoes the tools before this one.
          throw new Error(`Tool ${toolId} cannot be lent`)
        }
        lent.push(answer.loan)
      }
      return { loans: lent }
    })
  } catch (error) {
    if (refused) return refused
    throw error
  }
}
