import { priceOf, type Ticket } from '../src/habits.ts'

// PRICES has a kind called family now, so it is a Ticket
const family: Ticket = 'family'
const price: number = priceOf('family', 1)
