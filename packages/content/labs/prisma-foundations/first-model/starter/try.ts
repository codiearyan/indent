// What the campsite sees. Run it with npm run demo, after npm run setup.
import { allPitches, priceList } from './src/pitches.ts'

console.log('Every pitch:')
console.table(await allPitches())

console.log('The board at the gate:')
console.table(await priceList())
