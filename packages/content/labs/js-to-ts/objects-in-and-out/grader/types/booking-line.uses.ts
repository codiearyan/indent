import { bookingLine, type Booking } from '../src/bookings.ts'

// A booking with an id, a name, seats and a night gives a line
const booking: Booking = { id: 'B-41', name: 'Rufus Hale', seats: 6, night: '2027-04-02' }
const line: string = bookingLine(booking)
// The seats are a number, the rest is text
const seats: number = booking.seats
const words: string[] = [booking.id, booking.name, booking.night]
