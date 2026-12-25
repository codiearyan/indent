// A morning at the desk. Run it with npm run demo, after npm run setup.
import { allGuests, guestCard } from './src/guests.ts'
import { welcome } from './src/stays.ts'

console.log('The card of Mina Okoro:')
console.dir(await guestCard('mina.okoro@example.com'), { depth: null })
console.log('The card of somebody who never wrote:', await guestCard('nobody@example.com'))

const elin = { name: 'Elin Strand', email: 'elin@example.com', arrives: '2026-08-28', nights: 2, pitchId: 2 }
console.log('\nElin rings and books Hazel:')
console.dir(await welcome(elin), { depth: null })

console.log('\nTom asks for pitch 40, which is not there:')
try {
  await welcome({ ...elin, name: 'Tom Achterberg', email: 'tom@example.com', pitchId: 40 })
} catch (error) {
  console.log((error as Error).message)
}

console.log('\nEverybody in the database:')
console.table(await allGuests())
