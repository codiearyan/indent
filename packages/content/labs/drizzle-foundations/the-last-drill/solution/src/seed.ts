// One Saturday, small enough to read: eight tools, four members and what is out this
// week. The belt sander is on Marek's bench.
import { cards } from './cards.ts'
import { db } from './db.ts'
import { loans, members, tools } from './schema.ts'

await db.insert(tools).values(
  cards.map((card) => ({
    ...card,
    working: card.name !== 'Belt sander',
    note: card.name === 'Belt sander' ? 'Belt slips' : null
  }))
)
await db.insert(members).values([
  { name: 'Ines Farrow', email: 'ines@larkrise.example', joinedOn: '2025-09-13' },
  { name: 'Tom Achebe', email: 'tom@larkrise.example', joinedOn: '2025-11-02' },
  { name: 'Wren Castell', email: 'wren@larkrise.example', joinedOn: '2026-01-18' },
  { name: 'Yusuf Dell', email: 'yusuf@larkrise.example', joinedOn: '2026-04-27' }
])
await db.insert(loans).values([
  { toolId: 1, memberId: 3, lentOn: '2026-05-12', dueOn: '2026-05-19', returnedOn: '2026-05-18' },
  { toolId: 3, memberId: 2, lentOn: '2026-06-02', dueOn: '2026-06-09' }
])
