import { contactLine, type Customer } from '../src/orders.ts'

// A customer may give a phone number
const rings: Customer = { name: 'Juniper Vale', email: 'juniper@example.com', phone: '01632 960771' }
// A customer may leave the phone number out
const writes: Customer = { name: 'Fen Okafor', email: 'fen@example.com' }
// contactLine takes any Customer and gives back text
const line: string = contactLine(rings)
const other: string = contactLine(writes)
