import { countBy } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

const counts = countBy(bookings, (booking) => booking.night)

// @ts-expect-error: there may be no booking on a saturday, so the count may be missing
const saturday: number = counts.saturday
// @ts-expect-error: monday is not one of the nights toKey can give
counts.monday
// @ts-expect-error: a count is a number, so it is not text
const asText: string | undefined = counts.friday
