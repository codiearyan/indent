// Run it with: npm run demo
import { bookings } from './bookings.ts'
import { depositTotal, readyAfter } from './deposits.ts'
import { noteFor } from './notes.ts'

for (const { id, group, kinds } of bookings) {
  console.log(`${id}  ${group}: ${kinds.join(', ')}`)
  console.log(`  Deposit: £${(depositTotal(kinds) / 100).toFixed(2)}`)
  console.log(`  Out again after: ${readyAfter(kinds)} days`)
}

console.log('\nNotes for the bag')
for (const kind of ['dress', 'coat', 'hat', 'mask'] as const) {
  try {
    console.log(`  ${kind}: ${noteFor(kind) ?? '(none)'}`)
  } catch (error) {
    console.log(`  ${kind}: ${error}`)
  }
}
