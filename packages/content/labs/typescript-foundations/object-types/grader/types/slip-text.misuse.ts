import { slipText } from '../src/orders.ts'

// @ts-expect-error: an order without an id
slipText({ giftNote: 'With love' })
// @ts-expect-error: an id written as a number
slipText({ id: 1090 })
// @ts-expect-error: a gift note that is a number
slipText({ id: 'OK-1090', giftNote: 12 })
// @ts-expect-error: a misspelt gift note
slipText({ id: 'OK-1090', giftNoet: 'With love' })
// @ts-expect-error: a slip is text, so it is not a number
const asNumber: number = slipText({ id: 'OK-1090' })
