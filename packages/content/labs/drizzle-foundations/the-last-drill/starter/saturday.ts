// The code that was at the desk that Saturday: it looks first and writes after.
// Two people run it at the same time. Run it with: npm run saturday
import { and, eq, isNull } from 'drizzle-orm'
import { db } from './src/db.ts'
import { loans } from './src/schema.ts'

const drill = 1

async function lookThenLend(name: string, memberId: number) {
  const open = await db
    .select()
    .from(loans)
    .where(and(eq(loans.toolId, drill), isNull(loans.returnedOn)))
  console.log(`${name} looks: the drill is ${open.length === 0 ? 'in' : 'out'}`)
  if (open.length > 0) return
  try {
    await db
      .insert(loans)
      .values({ toolId: drill, memberId, lentOn: '2026-06-06', dueOn: '2026-06-13' })
    console.log(`${name} has the drill`)
  } catch (error) {
    const { cause } = error as Error
    console.log(`${name} is refused: ${cause instanceof Error ? cause.message : error}`)
  }
}

console.log()
await Promise.all([lookThenLend('Ines', 1), lookThenLend('Tom', 2)])
