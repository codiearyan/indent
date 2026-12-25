// Results and states, from an empty file. Run it with: node src/results.ts
// Check its types with: npm run types
//
// 1. Good news or bad news
// 2. A value either way
// 3. A booking from the website
// 4. Where the telescope is
//
// There is no JavaScript to bring over this time. You decide what the values look like, write that
// down as types, and then write the functions that use them.

// Task 1: Good news or bad news
// First the type Result<T>. It has one of two shapes: ok true with a value, or ok false with a
// reason, which is text. Then two small functions that make one of each.
export type Result<T> = { ok: true; value: T } | { ok: false; reason: string }

export function ok<T>(value: T): Result<T> {
  return { ok: true, value }
}

export function fail(reason: string): Result<never> {
  return { ok: false, reason }
}

const answers: Result<number>[] = [ok(3), fail('sold out')]
console.log('Answers:', answers)

// Task 2: A value either way
// The value of a good result, and the fallback for a bad one. A value of 0 is good news too: the
// night is full.
export function valueOr<T>(result: Result<T>, fallback: T): T {
  return result.ok ? result.value : fallback
}

console.log('Seats left:', valueOr({ ok: true, value: 0 }, 40))
console.log('Seats left:', valueOr({ ok: false, reason: 'no answer' }, 40))

// Task 3: A booking from the website
// First the type Booking: a name and a number of seats. readBooking gets the text the website sent
// and gives back a Result. When something is wrong the reason is one of: not JSON, no name, bad
// seats. Nothing is ever thrown.
export type Booking = { name: string; seats: number }

export function readBooking(text: string): Result<Booking> {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return fail('not JSON')
  }
  if (typeof data !== 'object' || data === null) return fail('no name')
  if (!('name' in data) || typeof data.name !== 'string') return fail('no name')
  if (!('seats' in data) || typeof data.seats !== 'number') return fail('bad seats')
  if (!Number.isInteger(data.seats) || data.seats < 1) return fail('bad seats')
  return ok({ name: data.name, seats: data.seats })
}

console.log('Booking:', readBooking('{ "name": "Ada Fenn", "seats": 2 }'))
console.log('Booking:', readBooking('{ "name": "Ada Fenn", "seats": "two" }'))
console.log('Booking:', readBooking('Ada Fenn, two seats'))

// Task 4: Where the telescope is
// First the types. A TelescopeState has a kind: parked, turning or watching. The last two have an
// object. A TelescopeEvent has a kind too: aim, with an object, arrive or park. next gives back the
// state after the event. An event that makes no sense right now changes nothing.
export type TelescopeState =
  | { kind: 'parked' }
  | { kind: 'turning'; object: string }
  | { kind: 'watching'; object: string }

export type TelescopeEvent = { kind: 'aim'; object: string } | { kind: 'arrive' } | { kind: 'park' }

export function next(state: TelescopeState, event: TelescopeEvent): TelescopeState {
  switch (event.kind) {
    case 'aim':
      if (state.kind === 'watching' && state.object === event.object) return state
      return { kind: 'turning', object: event.object }
    case 'arrive':
      return state.kind === 'turning' ? { kind: 'watching', object: state.object } : state
    case 'park':
      return { kind: 'parked' }
  }
}

console.log('Old Brass:', next({ kind: 'parked' }, { kind: 'aim', object: 'Saturn' }))
console.log('Old Brass:', next({ kind: 'turning', object: 'Saturn' }, { kind: 'arrive' }))
console.log('Old Brass:', next({ kind: 'parked' }, { kind: 'arrive' }))
