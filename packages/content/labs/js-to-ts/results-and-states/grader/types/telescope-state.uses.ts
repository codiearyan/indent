import { next, type TelescopeEvent, type TelescopeState } from '../src/results.ts'

// Each state can be written by hand
const states: TelescopeState[] = [
  { kind: 'parked' },
  { kind: 'turning', object: 'Mars' },
  { kind: 'watching', object: 'Mars' }
]
// Each event can be written by hand
const events: TelescopeEvent[] = [{ kind: 'aim', object: 'Mars' }, { kind: 'arrive' }, { kind: 'park' }]
// next takes any state with any event, and gives back a state
let state: TelescopeState = { kind: 'parked' }
for (const event of events) state = next(state, event)
// A telescope that is not parked has an object
const object = (now: TelescopeState): string => (now.kind === 'parked' ? 'nothing' : now.object)
