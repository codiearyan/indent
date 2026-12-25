import { slipText } from '../src/orders.ts'

// An order with a gift note gives a slip
const gift: string = slipText({ id: 'OK-1090', giftNote: 'With love' })
// An order that leaves the gift note out gives a slip too
const plain: string = slipText({ id: 'OK-1091' })
