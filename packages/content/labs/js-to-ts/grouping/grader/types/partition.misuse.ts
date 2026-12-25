import { partition } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

// @ts-expect-error: there are two lists, so there is no third
partition(bookings, (booking) => booking.seats > 4)[2]
// @ts-expect-error: the lists hold numbers, so they are not lists of text
const [long]: [string[], string[]] = partition([12, 45], (minutes) => minutes > 20)
// @ts-expect-error: the test reads something a booking does not have
partition(bookings, (booking) => booking.object === 'Saturn')
