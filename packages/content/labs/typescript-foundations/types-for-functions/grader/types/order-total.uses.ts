import { orderTotal } from '../src/pricing.ts'

// An order without a voucher gives a total
const plain: number = orderTotal(250, 640, true)
// An order with a voucher gives a total
const less: number = orderTotal(250, 640, true, 300)
