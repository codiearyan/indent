import { minutesByObserver, type Sighting } from '../src/sightings.ts'

declare const log: Sighting[]
// @ts-expect-error: one sighting is not a list of sightings
minutesByObserver(log[0])
// @ts-expect-error: the minutes are a number, so they are not text
const asText: string = minutesByObserver(log)['Tove'] ?? ''
// @ts-expect-error: an object comes back, not one number
const total: number = minutesByObserver(log)
