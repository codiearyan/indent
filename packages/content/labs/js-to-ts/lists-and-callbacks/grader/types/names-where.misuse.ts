import { namesWhere, type Sighting } from '../src/sightings.ts'

declare const log: Sighting[]
// @ts-expect-error: a call must bring a test
namesWhere(log)
// @ts-expect-error: a word is not a test
namesWhere(log, 'planet')
// @ts-expect-error: a test that takes text does not fit, it gets a sighting
namesWhere(log, (name: string) => name === 'Saturn')
// @ts-expect-error: a test gives back true or false, not the minutes
namesWhere(log, (entry) => entry.minutes)
// @ts-expect-error: a list of names comes back, not one name
const one: string = namesWhere(log, () => true)
