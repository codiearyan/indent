import { packingSlip } from '../src/packing.ts'

// Order has a giftNote now, and packingSlip takes an order with one
packingSlip({ id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false, giftNote: 'Happy birthday' })
