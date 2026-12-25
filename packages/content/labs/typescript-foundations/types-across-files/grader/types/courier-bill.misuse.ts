import { courierBill } from '../src/packing.ts'

// @ts-expect-error: a list of ids is not a list of orders
courierBill(['OK-3101'])
// @ts-expect-error: an order in the list needs its grams too
courierBill([{ id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, express: false }])
// @ts-expect-error: the bill is a list of lines, not one text
const text: string = courierBill([])
