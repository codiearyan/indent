import { totalMinutes, type Sighting } from '../src/sightings.ts'

declare const log: Sighting[]
// @ts-expect-error: one sighting is not a list of sightings
totalMinutes(log[0])
// @ts-expect-error: a list of numbers is not a list of sightings
totalMinutes([25, 40])
// @ts-expect-error: the total is a number, so it is not text
const asText: string = totalMinutes(log)
