import { namesWhere, type Sighting } from '../src/sightings.ts'

declare const log: Sighting[]
// A test written in the call knows that it gets a sighting
const early: string[] = namesWhere(log, (entry) => entry.minutes > 5 && entry.id < 'S-300')
// A test that is a function of its own can be passed too
function isGalaxy(entry: Sighting): boolean {
  return entry.kind === 'galaxy'
}
const galaxies: string[] = namesWhere(log, isGalaxy)
