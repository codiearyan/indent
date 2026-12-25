import { shippingFor } from '../src/shipping.ts'

// Order has a giftNote now, and shippingFor takes an order with one
shippingFor({ id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false, giftNote: 'Happy birthday' })
