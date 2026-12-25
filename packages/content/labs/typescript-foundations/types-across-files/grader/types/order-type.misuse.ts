import { newOrder, type Order } from '../src/order.ts'

// @ts-expect-error: an order has to say whether it is express
const unsaid: Order = { id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500 }
// @ts-expect-error: the tins of an order are a number, not text
const textTins: Order = { id: 'OK-3101', blend: 'Golden Yunnan', tins: '2', grams: 500, express: false }
// @ts-expect-error: express is true or false, not a word
const textExpress: Order = { id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: 'no' }
// @ts-expect-error: an order has grams, and nothing called weight
const weighed: Order = { id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false, weight: 500 }
// @ts-expect-error: newOrder needs the grams of one tin too
newOrder('OK-3101', 'Golden Yunnan', 2)
// @ts-expect-error: newOrder refuses tins written as text
newOrder('OK-3101', 'Golden Yunnan', '2', 250)
