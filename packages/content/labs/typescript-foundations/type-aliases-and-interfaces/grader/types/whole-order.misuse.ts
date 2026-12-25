import { orderSummary, type Order } from '../src/orders.ts'

const customer = { name: 'Juniper Vale', email: 'juniper@example.com' }
const line = { blend: 'Frost Sencha', tins: 4, gramsPerTin: 50 }
// @ts-expect-error: an order without a customer is refused
const nobody: Order = { id: 'OK-3307', lines: [line] }
// @ts-expect-error: an order without an id is refused
const noId: Order = { customer, lines: [line] }
// @ts-expect-error: lines is a list, so a single line is refused
const single: Order = { id: 'OK-3307', customer, lines: line }
// @ts-expect-error: a customer is a Customer, not just a name
orderSummary({ id: 'OK-3307', customer: 'Juniper Vale', lines: [line] })
// @ts-expect-error: every line needs the grams in each tin
orderSummary({ id: 'OK-3307', customer, lines: [{ blend: 'Frost Sencha', tins: 4 }] })
