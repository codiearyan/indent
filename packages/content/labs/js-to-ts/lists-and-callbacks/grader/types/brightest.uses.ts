import { brightest, type Sighting } from '../src/sightings.ts'

declare const log: Sighting[]
// A list of sightings gives a sighting, or undefined
const best: Sighting | undefined = brightest(log)
// After a check, the sighting can be read
if (best) best.object.toUpperCase()
