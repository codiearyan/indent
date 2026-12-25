import { ticketLine } from '../src/signs.ts'

// A name alone gives a line
const usual: string = ticketLine('Ivo Marsh')
// The options may be empty
const empty: string = ticketLine('Ivo Marsh', {})
// The seats may come alone
const seats: string = ticketLine('Ivo Marsh', { seats: 3 })
// The tea may come alone
const tea: string = ticketLine('Ivo Marsh', { tea: false })
// Both may come together, in any order
const both: string = ticketLine('Ivo Marsh', { tea: true, seats: 3 })
