import { priceOf, PRICES, type Ticket } from '../src/habits.ts'

// A kind of ticket and a number of seats give a price
const price: number = priceOf('child', 2)
// Every kind in PRICES is a Ticket
const kinds: Ticket[] = ['adult', 'child', 'student', 'member']
// The prices can still be read
const child: number = PRICES.child
