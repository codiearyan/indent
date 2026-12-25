import type { Order } from '../src/order.ts'
import { courierBill } from '../src/packing.ts'

const orders: Order[] = [{ id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false }]

// A list of orders gives a list of lines
const lines: string[] = courierBill(orders)
