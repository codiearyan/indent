import { minutesByObserver, type Sighting } from '../src/sightings.ts'

declare const log: Sighting[]
const totals = minutesByObserver(log)
// The minutes of an observer can be read by name
const tove: number = totals['Tove'] ?? 0
// Any name can be looked up
for (const { observer } of log) {
  const minutes: number = totals[observer] ?? 0
}
