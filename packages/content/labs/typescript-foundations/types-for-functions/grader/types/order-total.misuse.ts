import { orderTotal } from '../src/pricing.ts'

// @ts-expect-error: a call must say whether the order goes express
orderTotal(250, 640)
// @ts-expect-error: a voucher is a number of pence, not a code
orderTotal(250, 640, true, 'TEA10')
// @ts-expect-error: a total is a number, so it is not text
const asText: string = orderTotal(250, 640, true)
