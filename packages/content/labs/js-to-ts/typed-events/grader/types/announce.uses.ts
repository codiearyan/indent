import { announce, type Listeners } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string; shuttle: { from: string; riders: number } }

// Some events have listeners, and others have no list
const lot: Listeners<LotEvents> = {
  parking: [(free) => free.toFixed(0)],
  shuttle: [(shuttle) => shuttle.from.toUpperCase(), (shuttle) => shuttle.riders.toFixed(0)]
}
// Nobody listens to anything yet
const quiet: Listeners<LotEvents> = {}
// An event is announced with its own data, and the answer is a number
const heard: number = announce(lot, 'parking', 14)
const riders: number = announce(lot, 'shuttle', { from: 'Lower gate', riders: 9 })
const none: number = announce(quiet, 'lost', 'a mitten')
