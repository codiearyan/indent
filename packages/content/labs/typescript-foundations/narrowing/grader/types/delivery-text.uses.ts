import { deliveryText, type Delivery } from '../src/packing.ts'

// Each kind of delivery gives a line of text
const post: string = deliveryText(51, { kind: 'post', address: '12 Weir Road, Lowmarsh' })
const locker: string = deliveryText('OK-2210', { kind: 'locker', locker: 'L-04' })
const collect: string = deliveryText('OK-2210', { kind: 'collect' })
// A delivery of any kind gives a line of text
declare const either: Delivery
const line: string = deliveryText('OK-2210', either)
