import type { Order } from '../src/order.ts'
import { shippingFor } from '../src/shipping.ts'

const order: Order = { id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false }

// An Order from order.ts gives a number
const result: number = shippingFor(order)
