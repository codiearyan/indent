// Task 2: lend one tool, or say why not
// Task 3: lend several tools, all of them or none
import { db } from './db.ts'
import { loans, tools, type Loan } from './schema.ts'

export type Problem = 'out' | 'broken'

// Task 2
export async function lend(wish: {
  toolId: number
  memberId: number
  on: string
  dueOn: string
}): Promise<{ loan: Loan } | { problem: Problem }> {
  throw new Error('Not implemented')
}

// Task 3
export async function lendAll(wish: {
  memberId: number
  toolIds: number[]
  on: string
  dueOn: string
}): Promise<{ loans: Loan[] } | { problem: Problem; toolId: number }> {
  throw new Error('Not implemented')
}
