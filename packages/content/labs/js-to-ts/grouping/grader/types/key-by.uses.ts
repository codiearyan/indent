import { keyBy } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

// Text as keys, bookings as values
const byId: ReadonlyMap<string, Booking> = keyBy(bookings, (booking) => booking.id)
const seats: number | undefined = byId.get('B-31')?.seats
// Numbers as keys, text as values
const byLength: ReadonlyMap<number, string> = keyBy(['Vega', 'Mira'], (name) => name.length)
