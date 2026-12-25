import { readBooking, type Booking, type Result } from '../src/results.ts'

// Text gives a Result of a Booking
const read: Result<Booking> = readBooking('{}')
if (read.ok) {
  // The booking has a name, which is text, and seats, which are a number
  const line: string = read.value.name.toUpperCase() + read.value.seats.toFixed(0)
}
// A Booking can be written by hand
const booking: Booking = { name: 'Ada Fenn', seats: 2 }
