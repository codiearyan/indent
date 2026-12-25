import { readBooking, type Booking } from '../src/results.ts'

const read = readBooking('{}')

// @ts-expect-error: the booking may not be there, so ask for ok first
read.value.name
// @ts-expect-error: a booking comes as text, not as an object
readBooking({ name: 'Ada Fenn', seats: 2 })
// @ts-expect-error: seats are a number, not text
const text: Booking = { name: 'Ada Fenn', seats: '2' }
// @ts-expect-error: a booking needs its seats
const short: Booking = { name: 'Ada Fenn' }
if (read.ok) {
  // @ts-expect-error: a booking has no telescope
  read.value.telescope
}
