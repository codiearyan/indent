import { ticketLine } from '../src/signs.ts'

// @ts-expect-error: a ticket needs a name
ticketLine()
// @ts-expect-error: seats written as text are refused
ticketLine('Ivo Marsh', { seats: '3' })
// @ts-expect-error: tea is true or false, not a word
ticketLine('Ivo Marsh', { tea: 'no' })
// @ts-expect-error: an option that does not exist, here a misspelt seats, is refused
ticketLine('Ivo Marsh', { seat: 3 })
// @ts-expect-error: the seats go in the options, not in a place of their own
ticketLine('Ivo Marsh', 3)
