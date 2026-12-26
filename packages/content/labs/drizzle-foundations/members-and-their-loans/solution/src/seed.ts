// Puts the cards, the members and the loan book into the database.
import { cards, loanBook, people } from './cards.ts'
import { db } from './db.ts'
import { loans, members, tools } from './schema.ts'

await db.insert(tools).values([...cards])
await db.insert(members).values([...people])
await db
  .insert(loans)
  .values(
    loanBook.map(([toolId, memberId, lentOn, dueOn, returnedOn]) => ({
      toolId,
      memberId,
      lentOn,
      dueOn,
      returnedOn
    }))
  )
