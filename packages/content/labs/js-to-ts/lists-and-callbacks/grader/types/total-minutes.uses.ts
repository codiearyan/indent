import { totalMinutes, type Sighting } from '../src/sightings.ts'

declare const log: Sighting[]
// A list of sightings gives a number
const total: number = totalMinutes(log)
// An empty list gives a number too
const none: number = totalMinutes([])
