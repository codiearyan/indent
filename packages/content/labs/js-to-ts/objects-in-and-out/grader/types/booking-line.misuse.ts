import { bookingLine, type Booking } from '../src/bookings.ts'

const booking: Booking = { id: 'B-41', name: 'Rufus Hale', seats: 6, night: '2027-04-02' }
// @ts-expect-error: a booking without a night is not a booking
bookingLine({ id: 'B-41', name: 'Rufus Hale', seats: 6 })
// @ts-expect-error: seats written as text are refused
bookingLine({ id: 'B-41', name: 'Rufus Hale', seats: '6', night: '2027-04-02' })
// @ts-expect-error: nothing may write a new id into a booking
booking.id = 'B-41*'
// @ts-expect-error: a line is text, so it is not a number
const asNumber: number = bookingLine(booking)
