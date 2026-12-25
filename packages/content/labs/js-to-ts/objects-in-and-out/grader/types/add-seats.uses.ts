import { addSeats, type Booking } from '../src/bookings.ts'

const booking: Booking = { id: 'B-41', name: 'Rufus Hale', seats: 6, night: '2027-04-02' }
// A booking and a number of extra seats give a booking
const more: Booking = addSeats(booking, 1)
// What comes back can go in again
const again: Booking = addSeats(more, 1)
