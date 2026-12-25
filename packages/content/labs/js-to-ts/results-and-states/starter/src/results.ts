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
export function ok() {}

export function fail() {}

const answers: Result<number>[] = [ok(3), fail('sold out')]
console.log('Answers:', answers)

// Task 2: A value either way
// The value of a good result, and the fallback for a bad one. A value of 0 is good news too: the
// night is full.
export function valueOr() {}

console.log('Seats left:', valueOr({ ok: true, value: 0 }, 40))
console.log('Seats left:', valueOr({ ok: false, reason: 'no answer' }, 40))

// Task 3: A booking from the website
// First the type Booking: a name and a number of seats. readBooking gets the text the website sent
// and gives back a Result. When something is wrong the reason is one of: not JSON, no name, bad
// seats. Nothing is ever thrown.
export function readBooking() {}

console.log('Booking:', readBooking('{ "name": "Ada Fenn", "seats": 2 }'))
console.log('Booking:', readBooking('{ "name": "Ada Fenn", "seats": "two" }'))
console.log('Booking:', readBooking('Ada Fenn, two seats'))

// Task 4: Where the telescope is
// First the types. A TelescopeState has a kind: parked, turning or watching. The last two have an
// object. A TelescopeEvent has a kind too: aim, with an object, arrive or park. next gives back the
// state after the event. An event that makes no sense right now changes nothing.
export function next() {}

console.log('Old Brass:', next({ kind: 'parked' }, { kind: 'aim', object: 'Saturn' }))
console.log('Old Brass:', next({ kind: 'turning', object: 'Saturn' }, { kind: 'arrive' }))
console.log('Old Brass:', next({ kind: 'parked' }, { kind: 'arrive' }))
