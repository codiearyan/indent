import { deliveryText } from '../src/packing.ts'

// @ts-expect-error: a kind of delivery the shop does not have is refused
deliveryText('OK-2210', { kind: 'drone' })
// @ts-expect-error: a post delivery without its address is refused
deliveryText('OK-2210', { kind: 'post' })
// @ts-expect-error: true or false is not a ref
deliveryText(true, { kind: 'collect' })
// @ts-expect-error: a delivery line is text, so it is not a number
const asNumber: number = deliveryText('OK-2210', { kind: 'collect' })
