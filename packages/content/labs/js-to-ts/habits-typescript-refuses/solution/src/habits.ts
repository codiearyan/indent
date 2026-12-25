// Helpers for the desk, in TypeScript. Run them with: node src/habits.ts
// Check their types with: npm run types
// Wystan's originals are in src/habits.js. Run them with: node src/habits.js
//
// 1. A card for a telescope
// 2. A row, or nothing
// 3. The price of a ticket
// 4. Any date, as text
//
// Every task has a habit in it that the compiler refuses. Bring the old body over as it is, read the
// error, then write it the typed way. The lines right below are for every task.

export type Telescope = { id: string; name: string; apertureMm: number }

const rows = ['Ada Fenn', 'Ivo Marsh', 'Tove Lind']

// Task 1: A card for a telescope
// First the type Card, with export in front: a title, a size, and a note that only some cards have.
// Then the card. From 300 mm up, the note says: Bring the ladder
export type Card = { title: string; size: string; note?: string }

export function makeCard(telescope: Telescope): Card {
  const card: Card = { title: telescope.name, size: `${telescope.apertureMm} mm` }
  if (telescope.apertureMm >= 300) card.note = 'Bring the ladder'
  return card
}

console.log('Card:', makeCard({ id: 'T-1', name: 'Old Brass', apertureMm: 200 }))
console.log('Card:', makeCard({ id: 'T-4', name: 'The Bucket', apertureMm: 400 }))

// Task 2: A row, or nothing
// Where a name is in the list, counting from 0, or undefined when it is not there.
export function findRow(rows: string[], name: string): number | undefined {
  for (let i = 0; i < rows.length; i++) {
    if (rows[i] === name) return i
  }
  return undefined
}

// The sign for the visitor, counting from 1: Row 3. Without a row: Ask at the desk
export function rowSign(rows: string[], name: string): string {
  const row = findRow(rows, name)
  return row === undefined ? 'Ask at the desk' : `Row ${row + 1}`
}

console.log('Sign:', rowSign(rows, 'Tove Lind'))
console.log('Sign:', rowSign(rows, 'Bram Oake'))

// Task 3: The price of a ticket
// The prices are in pence, and members get in free. Nothing may change them while the code runs.
// Write the type Ticket from them, with export in front, then the price of a number of seats.
export const PRICES = { adult: 1200, child: 600, student: 900, member: 0 } as const

export type Ticket = keyof typeof PRICES

export function priceOf(ticket: Ticket, seats: number): number {
  return PRICES[ticket] * seats
}

console.log('Price:', priceOf('student', 2))

// Task 4: Any date, as text
// The day, like: 2027-03-14. It comes in as text, as milliseconds since 1970 or as a Date. The
// oldest nights in the log are from before 1970, so their milliseconds are below 0.
export function toDateText(when: string | number | Date): string {
  if (typeof when === 'string') return when.slice(0, 10)
  const date = when instanceof Date ? when : new Date(when)
  return date.toISOString().slice(0, 10)
}

console.log('Day:', toDateText('2027-03-14T19:30'))
console.log('Day:', toDateText(1804982400000))
console.log('Day:', toDateText(new Date('2027-03-14')))
