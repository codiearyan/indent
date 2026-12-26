// The board above the desk, and what it costs. Run it with: npm run demo
import { board, overdueByMember } from './src/board.ts'
import { openLoanOf } from './src/loans.ts'
import { count, plan } from './src/look.ts'

const today = '2026-06-01'

const wall = await count(board)
console.log(`\nThe board, ${wall.answer.length} tools (${wall.cost}). The first six:`)
console.table(wall.answer.slice(0, 6))

const late = await count(() => overdueByMember(today))
console.log(`\nLate on ${today}, ${late.answer.length} members (${late.cost}). The first five:`)
console.table(late.answer.slice(0, 5))

console.log('\nHow the database finds the open loan of one tool:')
for (const step of plan(openLoanOf(1))) console.log(' ', step)
