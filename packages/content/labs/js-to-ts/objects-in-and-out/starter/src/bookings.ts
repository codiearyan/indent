// The booking helpers, in TypeScript. Run them with: node src/bookings.ts
// Check their types with: npm run types
// Wystan's originals are in src/bookings.js. Run them with: node src/bookings.js
//
// 1. A line for the gate
// 2. More seats
// 3. How to reach a visitor
// 4. One night, added up
//
// Put each function from src/bookings.js in the place of the empty one. Write the types it needs
// right above it, with export in front, and deal with what the compiler finds. The lines from here
// to Task 1 are for every task and stay as they are.

const HILL_SEATS = 40
const MOST_SEATS = 8

const ada = { id: 'B-12', name: 'Ada Fenn', seats: 2, night: '2027-03-14' }
const bookings = [
  { id: 'B-14', name: 'Ivo Marsh', seats: 1, night: '2027-03-14' },
  { id: 'B-15', name: 'Tove Lind', seats: 4, night: '2027-03-14' },
  { id: 'B-16', name: 'Sefa Oduya', seats: 3, night: '2027-03-15' }
]

// Task 1: A line for the gate
// First the type Booking: what a booking holds. Its id is given once and never written again.
// Then the line, like: B-12 Ada Fenn, 2 seats, 2027-03-14
export function bookingLine() {}

console.log('Line:', bookingLine(ada))

// Task 2: More seats
// A new booking with the same id. The old one stays as it was. Never more than MOST_SEATS.
export function addSeats() {}

console.log('More seats:', addSeats(ada, 3))
console.log('Before:', ada)

// Task 3: How to reach a visitor
// First the type Visitor: the three calls below show what one holds, and what may be missing.
// Then the email, or else the phone number, or else a note to leave. Nobody leaves a blank one.
export function contactFor() {}

console.log('Reach:', contactFor({ name: 'Ada Fenn', contact: { email: 'ada@fenn.example' } }))
console.log('Reach:', contactFor({ name: 'Tove Lind', contact: { phone: '01632 960114' } }))
console.log('Reach:', contactFor({ name: 'Ivo Marsh' }))

// Task 4: One night, added up
// First the type NightTotals: the bookings, the seats taken and the seats still free, as numbers.
// Then the totals of one night. An empty night has totals too.
export function nightTotals() {}

console.log('Totals:', nightTotals(bookings, '2027-03-14'))
console.log('Totals:', nightTotals(bookings, '2027-03-20'))
