// Helpers for the desk, by Wystan. Run them with: node src/habits.js

const rows = ['Ada Fenn', 'Ivo Marsh', 'Tove Lind']

// The card that stands next to a telescope.
export function makeCard(telescope) {
  const card = {}
  card.title = telescope.name
  card.size = `${telescope.apertureMm} mm`
  if (telescope.apertureMm >= 300) card.note = 'Bring the ladder'
  return card
}

console.log('Card:', makeCard({ id: 'T-1', name: 'Old Brass', apertureMm: 200 }))
console.log('Card:', makeCard({ id: 'T-4', name: 'The Bucket', apertureMm: 400 }))

// Where somebody sits, counting from 0. False if they do not.
export function findRow(rows, name) {
  for (let i = 0; i < rows.length; i++) {
    if (rows[i] === name) return i
  }
  return false
}

// People count from 1.
export function rowSign(rows, name) {
  return `Row ${findRow(rows, name) + 1}`
}

console.log('Sign:', rowSign(rows, 'Tove Lind'))
console.log('Sign:', rowSign(rows, 'Bram Oake'))

// What the tickets cost, in pence. Members get in free.
export const PRICES = { adult: 1200, child: 600, student: 900, member: 0 }

export function priceOf(ticket, seats) {
  return (PRICES[ticket] || 0) * seats
}

console.log('Price:', priceOf('student', 2))
console.log('Price:', priceOf('studnet', 2))

// The day, whatever they give me. They give me anything.
export function toDateText(when) {
  if (when.getTime) return when.toISOString().slice(0, 10)
  if (when > 0) return new Date(when).toISOString().slice(0, 10)
  return when.slice(0, 10)
}

console.log('Day:', toDateText('2027-03-14T19:30'))
console.log('Day:', toDateText(1804982400000))
console.log('Day:', toDateText(new Date('2027-03-14')))
