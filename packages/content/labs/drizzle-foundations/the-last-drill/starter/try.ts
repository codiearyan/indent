// The busy Saturday again. Run it with: npm run demo
import { db } from './src/db.ts'
import { lend, lendAll } from './src/loans.ts'
import { join } from './src/members.ts'
import { loans } from './src/schema.ts'

const on = '2026-06-06'
const dueOn = '2026-06-13'

console.log('Somebody new, twice with the same e-mail:')
console.log(await join({ name: 'Ada Moss', email: 'ada@larkrise.example', joinedOn: on }))
console.log(await join({ name: 'A. Moss', email: 'ada@larkrise.example', joinedOn: on }))

console.log('Ines and Tom ask for the last drill at the same moment:')
const answers = await Promise.all([
  lend({ toolId: 1, memberId: 1, on, dueOn }),
  lend({ toolId: 1, memberId: 2, on, dueOn })
])
for (const answer of answers) console.log(answer)

console.log('Wren wants the vice, the saw and the belt sander, or nothing:')
console.log(await lendAll({ memberId: 3, toolIds: [7, 5, 8], on, dueOn }))

console.log('Every loan in the file:')
console.table(await db.select().from(loans))
