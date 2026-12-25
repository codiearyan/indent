// Type tools. Run the examples with: node src/tools.ts
// Check their types with: npm run types
//
// 1. Everything optional
// 2. Only some fields
// 3. What a function gives back
// 4. What is inside a promise
// 5. Names for listeners
//
// Everything you write here is a type, so Node never sees it: it takes types out before it runs the
// file. The work happens in the compiler. Under each task, a few lines use your type on something
// from the observatory, and the compiler refuses them until the type is there.

export type Booking = {
  readonly id: string
  name: string
  seats: number
  night: string
  email?: string
}

// Task 1: Everything optional
// OptionalAll<T> is T with every property optional.
// Nerys sends only what changed on a booking.
export type OptionalAll<T> = { [Key in keyof T]?: T[Key] }

const change: OptionalAll<Booking> = { seats: 4 }
const booking: Booking = { id: 'B-12', name: 'Ada Fenn', seats: 2, night: '2027-03-14' }
console.log('Changed:', { ...booking, ...change })

// Task 2: Only some fields
// OnlyFields<T, Keys> is T with nothing but the properties named in Keys.
// The list at the gate shows names and seats, and nobody's email.
export type OnlyFields<T, Keys extends keyof T> = { [Key in Keys]: T[Key] }

const gateLine: OnlyFields<Booking, 'name' | 'seats'> = { name: 'Ada Fenn', seats: 4 }
console.log('Gate:', gateLine.name, gateLine.seats)

// Task 3: What a function gives back
// ResultOf<F> is the type of what a function of type F gives back, and never for anything else.
// Wystan's report has no type for its result, and he sees no reason to write one.
export function nightReport(night: string, seats: number[]) {
  const sold = seats.reduce((sum, count) => sum + count, 0)
  return { night, bookings: seats.length, sold }
}

export type ResultOf<F> = F extends (...args: never[]) => infer Result ? Result : never

const report: ResultOf<typeof nightReport> = nightReport('2027-03-14', [2, 4, 1])
console.log('Sold:', report.sold, 'seats in', report.bookings, 'bookings')

// Task 4: What is inside a promise
// Unwrap<T> is what you have after waiting for a T, even for a promise of a promise. Anything that
// is not a promise stays as it is.
export async function loadForecast(night: string) {
  return { night, cloudPercent: 15 }
}

export type Unwrap<T> = T extends Promise<infer Inner> ? Unwrap<Inner> : T

type Forecast = Unwrap<ResultOf<typeof loadForecast>>
const guess: Forecast = { night: '2027-03-15', cloudPercent: 40 }
console.log('Wystan guesses', guess.cloudPercent, 'percent clouds')

// Task 5: Names for listeners
// OnName<Name> is the name of an event with on in front, as in onBooking.
// Handlers<Events> has one function per event, under that name, which takes the event's data.
export type OnName<Name extends string> = `on${Capitalize<Name>}`

export type Handlers<Events> = {
  [Name in keyof Events & string as OnName<Name>]: (data: Events[Name]) => void
}

type DeskEvents = { booking: { name: string; seats: number }; clouds: number }
const desk: Handlers<DeskEvents> = {
  onBooking: (booked) => console.log('Booked:', booked.name, booked.seats),
  onClouds: (percent) => console.log('Clouds:', percent)
}
desk.onBooking({ name: 'Ada Fenn', seats: 2 })
desk.onClouds(70)
