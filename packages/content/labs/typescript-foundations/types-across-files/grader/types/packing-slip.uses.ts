import type { Order } from '../src/order.ts'
import { packingSlip } from '../src/packing.ts'

const order: Order = { id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false }

// An Order from order.ts gives text
const result: string = packingSlip(order)
