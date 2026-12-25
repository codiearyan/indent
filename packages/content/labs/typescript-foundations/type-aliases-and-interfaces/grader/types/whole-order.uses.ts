import { orderSummary, type Customer, type Line, type Order } from '../src/orders.ts'

const customer: Customer = { name: 'Juniper Vale', email: 'juniper@example.com' }
const lines: Line[] = [{ blend: 'Frost Sencha', tins: 4, gramsPerTin: 50 }]
// An order has an id, a customer and a list of lines
const order: Order = { id: 'OK-3307', customer, lines }
// An order may have no lines yet
const empty: Order = { id: 'OK-3309', customer, lines: [] }
const summary: string = orderSummary(order)
