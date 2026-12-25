import { uniqueBy } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

// A key that is text: bookings come out
const one: Booking[] = uniqueBy(bookings, (booking) => booking.name)
// A key that is a number: text comes out
const lengths: string[] = uniqueBy(['Vega', 'Mira'], (name) => name.length)
// A key that is true or false: numbers come out
const sides: number[] = uniqueBy([1, 2, 3], (table) => table % 2 === 0)
