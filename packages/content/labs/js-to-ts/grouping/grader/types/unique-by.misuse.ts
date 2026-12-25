import { uniqueBy } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

// @ts-expect-error: a list of bookings comes out, not a list of their names
const names: string[] = uniqueBy(bookings, (booking) => booking.name)
// @ts-expect-error: toKey reads something a booking does not have
uniqueBy(bookings, (booking) => booking.object)
// @ts-expect-error: toKey is a function, not the name of a property
uniqueBy(bookings, 'name')
