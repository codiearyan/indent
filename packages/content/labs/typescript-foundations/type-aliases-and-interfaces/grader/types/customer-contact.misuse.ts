import { contactLine, type Customer } from '../src/orders.ts'

// @ts-expect-error: a customer without an email is refused
const noEmail: Customer = { name: 'Fen Okafor', phone: '01632 960771' }
// @ts-expect-error: a customer without a name is refused
const noName: Customer = { email: 'fen@example.com' }
// @ts-expect-error: a phone number is text, because it starts with a 0
contactLine({ name: 'Fen Okafor', email: 'fen@example.com', phone: 1632960771 })
// @ts-expect-error: a contact line is text, so it is not a number
const asNumber: number = contactLine({ name: 'Fen Okafor', email: 'fen@example.com' })
