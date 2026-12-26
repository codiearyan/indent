// August at the campsite. Run it with npm run demo, after npm run setup.
import { allGuests, forgetGuest } from './src/guests.ts'
import { allPitches, closePitch, raisePrices, setPrice } from './src/pitches.ts'

console.log('Before August:')
console.table(await allPitches())

console.log('Oak has a new table:', await setPrice(1, 1950))
console.log('A pitch that is not there:', await setPrice(70, 1950))

console.log('\nVans cost 3 pounds more. Pitches changed:', await raisePrices('van', 300))
console.table(await allPitches())

console.log('Stream is under water. Taken out:', await closePitch(3))
console.log('And once more:', await closePitch(3))

console.log('\nThe guest who asked to be forgotten:', await forgetGuest('colm@example.com'))
console.log('An email nobody has:', await forgetGuest('nobody@example.com'))

console.log('\nPitches left:', (await allPitches()).map((pitch) => pitch.name).join(', '))
console.log('Guests left:')
console.table(await allGuests())
