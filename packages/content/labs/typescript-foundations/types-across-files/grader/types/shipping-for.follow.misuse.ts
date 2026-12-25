import { shippingFor } from '../src/shipping.ts'

// @ts-expect-error: Order has a giftNote now, so an order without one is not finished
shippingFor({ id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false })
