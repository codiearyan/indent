// The sign helpers, in TypeScript. Run them with: node src/signs.ts
// Check their types with: npm run types
// Wystan's originals are in src/signs.js. Run them with: node src/signs.js
//
// 1. A title that fits the sign
// 2. A greeting, with or without a title
// 3. The average of any number of readings
// 4. A ticket line with options
//
// Put each function from src/signs.js in the place of the empty one. The calls under it leave
// things out, and that is the point: say in the types what may be missing, and in the body what
// happens then.

// Task 1: A title that fits the sign
// The sign is 24 characters wide unless a call says otherwise. The three dots count too.
export function shorten(text: string, most: number = 24): string {
  if (text.length <= most) return text
  return text.slice(0, most - 3).trimEnd() + '...'
}

console.log('Sign:', shorten('The moons of Jupiter, all four'))
console.log('Sign:', shorten('The moons of Jupiter, all four', 12))

// Task 2: A greeting, with or without a title
// Most visitors have no title. Some leave the box on the form blank, and that is no title either.
export function greeting(name: string, title?: string): string {
  const trimmed = title?.trim()
  if (!trimmed) return `Welcome, ${name}`
  return `Welcome, ${trimmed} ${name}`
}

console.log(greeting('Ada Fenn', ' Dr '))
console.log(greeting('Ada Fenn'))

// Task 3: The average of any number of readings
// Each reading says how steady the sky was, from 1 to 5. On a cloudy night there are none, and then
// there is no average either.
export function average(...readings: number[]): number | undefined {
  if (readings.length === 0) return undefined
  let sum = 0
  for (const reading of readings) sum += reading
  return sum / readings.length
}

console.log('Seeing:', average(3, 4, 5))
console.log('Seeing:', average())

// Task 4: A ticket line with options
// A ticket is for 1 seat and comes with tea, unless the options say otherwise. A call may give both
// options, one of them, or no options at all.
type TicketOptions = {
  seats?: number
  tea?: boolean
}

export function ticketLine(name: string, options: TicketOptions = {}): string {
  const seats = options.seats ?? 1
  const tea = options.tea ?? true
  const line = `${name}, ${seats} ${seats === 1 ? 'seat' : 'seats'}`
  return tea ? line : `${line}, no tea`
}

console.log(ticketLine('Ada Fenn'))
console.log(ticketLine('Ada Fenn', { seats: 2 }))
console.log(ticketLine('Ada Fenn', { seats: 2, tea: false }))
