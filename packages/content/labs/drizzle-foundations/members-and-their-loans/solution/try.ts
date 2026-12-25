// The member card at the desk. Run it with: npm run demo
import { db } from './src/db.ts'
import { memberCard, openCards } from './src/members.ts'

console.log('\nTables that db.query knows:', Object.keys(db.query).join(', ') || 'none yet')

console.log('\nThe card of member 1:')
console.dir(await memberCard(1), { depth: null })

console.log('\nEverybody who has something out:')
console.dir(await openCards(), { depth: null })
