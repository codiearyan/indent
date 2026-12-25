import { next, type TelescopeEvent, type TelescopeState } from '../src/results.ts'

declare const now: TelescopeState

// @ts-expect-error: a parked telescope has no object, so ask for the kind first
now.object
// @ts-expect-error: a parked telescope is not aimed at anything
const parked: TelescopeState = { kind: 'parked', object: 'Mars' }
// @ts-expect-error: a watching telescope watches something
const watching: TelescopeState = { kind: 'watching' }
// @ts-expect-error: there is no such state
const lost: TelescopeState = { kind: 'lost' }
// @ts-expect-error: aim needs an object
const aim: TelescopeEvent = { kind: 'aim' }
// @ts-expect-error: there is no such event
next(now, { kind: 'dance' })
// @ts-expect-error: an event is not a state
next({ kind: 'arrive' }, { kind: 'park' })
