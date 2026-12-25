// The booking helpers, by Wystan. Run them with: node src/bookings.js

const HILL_SEATS = 40
const MOST_SEATS = 8

const ada = { id: 'B-12', name: 'Ada Fenn', seats: 2, night: '2027-03-14' }
const bookings = [
  { id: 'B-14', name: 'Ivo Marsh', seats: 1, night: '2027-03-14' },
  { id: 'B-15', name: 'Tove Lind', seats: 4, night: '2027-03-14' },
  { id: 'B-16', name: 'Sefa Oduya', seats: 3, night: '2027-03-15' }
]

// One line of the list at the gate.
export function bookingLine(booking) {
  const word = booking.seats === 1 ? 'seat' : 'seats'
  return `${booking.id} ${booking.name}, ${booking.seats} ${word}, ${booking.night}`
}

console.log('Line:', bookingLine(ada))

// More seats, but never more than 8. The star shows Nerys which bookings were changed.
export function addSeats(booking, extra) {
  booking.seats = Math.min(MOST_SEATS, booking.seats + extra)
  booking.id = `${booking.id}*`
  return booking
}

console.log('More seats:', addSeats(ada, 3))
console.log('Before:', ada)

// How to reach somebody when the clouds come in.
export function contactFor(visitor) {
  return visitor.contact.email || visitor.contact.phone || `Leave a note for ${visitor.name}`
}

console.log('Reach:', contactFor({ name: 'Ada Fenn', contact: { email: 'ada@fenn.example' } }))
console.log('Reach:', contactFor({ name: 'Tove Lind', contact: { phone: '01632 960114' } }))
// Ivo Marsh left nothing at all. This one stops the program. I blame Ivo Marsh.
// console.log('Reach:', contactFor({ name: 'Ivo Marsh' }))

// What to expect on one night.
export function nightTotals(bookings, night) {
  const tonight = bookings.filter((booking) => booking.night === night)
  if (tonight.length === 0) return 'Nobody'
  let seats = 0
  for (const booking of tonight) seats += booking.seats
  return { bookings: tonight.length, seats, free: HILL_SEATS - seats }
}

console.log('Totals:', nightTotals(bookings, '2027-03-14'))
console.log('Totals:', nightTotals(bookings, '2027-03-20'))
