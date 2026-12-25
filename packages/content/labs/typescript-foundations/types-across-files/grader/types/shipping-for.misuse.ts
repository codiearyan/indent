import { shippingFor } from '../src/shipping.ts'

// @ts-expect-error: an order without its blend and grams is not an Order
shippingFor({ id: 'OK-3101', tins: 2, express: false })
// @ts-expect-error: the id of an order is not the whole order
shippingFor('OK-3101')
// @ts-expect-error: the result is a number, so it is not true or false
const wrong: boolean = shippingFor({ id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false })
