import { keyBy } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

const byId = keyBy(bookings, (booking) => booking.id)
const byNight = keyBy(bookings, (booking) => booking.night)

// @ts-expect-error: there may be no booking with this id, so its seats cannot be read without a check
byId.get('B-31').seats
// @ts-expect-error: the keys are text, so a number finds nothing
byId.get(31)
// @ts-expect-error: monday is not one of the nights toKey can give
byNight.get('monday')
// @ts-expect-error: a booking has no object
byId.get('B-31')?.object
