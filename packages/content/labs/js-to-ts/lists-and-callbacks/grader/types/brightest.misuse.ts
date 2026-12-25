import { brightest, type Sighting } from '../src/sightings.ts'

declare const log: Sighting[]
// @ts-expect-error: there may be no brightest sighting, so its object cannot be read without a check
brightest(log).object
// @ts-expect-error: a list of names is not a list of sightings
brightest(['Saturn', 'Jupiter'])
// @ts-expect-error: one sighting comes back, not a list
const list: Sighting[] | undefined = brightest(log)
