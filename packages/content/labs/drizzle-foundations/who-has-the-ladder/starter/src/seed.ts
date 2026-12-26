// Puts the cards, the members and the loan book into the database.
import { cards, loanBook, people } from './cards.ts'
import { db } from './db.ts'
import { members, tools } from './schema.ts'

await db.insert(tools).values([...cards])
await db.insert(members).values([...people])

// Plain SQL, so the demo runs before the loans table is described.
const library = db.$client
if (library.prepare("SELECT 1 FROM sqlite_master WHERE name = 'loans'").get()) {
  const lend = library.prepare(
    'INSERT INTO loans (toolId, memberId, lentOn, dueOn, returnedOn) VALUES (?, ?, ?, ?, ?)'
  )
  for (const loan of loanBook) lend.run(...loan)
} else {
  console.log('\nThere is no loans table yet, so the loan book stays on paper. That is Task 1.')
}
