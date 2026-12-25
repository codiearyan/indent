import { addSeats, type Booking } from '../src/bookings.ts'

const booking: Booking = { id: 'B-41', name: 'Rufus Hale', seats: 6, night: '2027-04-02' }
// @ts-expect-error: a call must say how many seats are added
addSeats(booking)
// @ts-expect-error: extra seats written as text are refused
addSeats(booking, '2')
// @ts-expect-error: an id by itself is not a booking
addSeats('B-41', 2)
// @ts-expect-error: a booking comes back, not a number of seats
const seats: number = addSeats(booking, 2)
