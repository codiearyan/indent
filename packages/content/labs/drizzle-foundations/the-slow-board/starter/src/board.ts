// Task 1: the board, with the same few statements however many tools there are
// Task 2: who is late, counted and added up by the database
// Task 3 is in src/schema.ts
import { asc, eq } from 'drizzle-orm'
import { db } from './db.ts'
import { openLoanOf } from './loans.ts'
import { loans, members, tools } from './schema.ts'

export type BoardRow = { name: string; borrower: string | null; dueOn: string | null }

// Task 1: the rows are right. The number of statements is not.
export async function board(): Promise<BoardRow[]> {
  const rows: BoardRow[] = []
  for (const tool of await db.select().from(tools).orderBy(asc(tools.name))) {
    const [loan] = await openLoanOf(tool.id)
    if (!loan) {
      rows.push({ name: tool.name, borrower: null, dueOn: null })
      continue
    }
    const [member] = await db.select().from(members).where(eq(members.id, loan.memberId))
    rows.push({ name: tool.name, borrower: member.name, dueOn: loan.dueOn })
  }
  return rows
}

// Task 2: the rows are right. It fetches every loan there ever was to work them out.
export async function overdueByMember(today: string) {
  const everyLoan = await db
    .select()
    .from(loans)
    .innerJoin(tools, eq(tools.id, loans.toolId))
    .innerJoin(members, eq(members.id, loans.memberId))
  const byMember = new Map<number, { member: string; late: number; depositPence: number }>()
  for (const { loans: loan, tools: tool, members: member } of everyLoan) {
    if (loan.returnedOn !== null || loan.dueOn >= today) continue
    const line = byMember.get(member.id) ?? { member: member.name, late: 0, depositPence: 0 }
    line.late += 1
    line.depositPence += tool.depositPence
    byMember.set(member.id, line)
  }
  return [...byMember.values()].sort((a, b) => b.late - a.late || (a.member < b.member ? -1 : 1))
}
