// What the desk asks. Run it with npm run demo, after npm run setup.
import { allPitches, findPitches, pitchNamed, searchPitches } from './src/pitches.ts'

console.log('Every pitch:')
console.table(await allPitches())

console.log('The pitch called Fern:', await pitchNamed('Fern'))
console.log('The pitch called Willow:', await pitchNamed('Willow'))

console.log('\nNames with "EA" in them:')
console.table(await searchPitches('EA'))
console.log('Names with "%" in them:', await searchPitches('%'))

console.log('\nWith power, at most 30 pounds:')
console.table(await findPitches({ power: true, maxNightPence: 3000 }))
