import { priceOf, PRICES, type Ticket } from '../src/habits.ts'

// @ts-expect-error: a misspelt kind of ticket is refused
priceOf('adlut', 2)
// @ts-expect-error: a Ticket is one of the kinds in PRICES, not any text
const any: Ticket = 'pensioner'
// @ts-expect-error: seats written as text are refused
priceOf('adult', '2')
// @ts-expect-error: a price cannot be changed while the code runs
PRICES.adult = 100
