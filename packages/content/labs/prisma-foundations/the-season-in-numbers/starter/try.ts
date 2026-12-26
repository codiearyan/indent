// The evening after the season. Run it with npm run demo, after npm run setup.
import { nightsPerPitch, regulars, totals } from './src/season.ts'

console.log('The whole season:', await totals())

console.log('\nNights on every pitch:')
console.table(await nightsPerPitch())

console.log('\nGuests who came three times or more:')
console.table(await regulars(3))
