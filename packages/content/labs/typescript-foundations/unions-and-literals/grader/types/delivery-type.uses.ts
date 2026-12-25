import { deliveryFor, type Delivery } from '../src/delivery.ts'

// A delivery of each kind, with what that kind needs
const post: Delivery = { kind: 'post', address: '12 Weir Road, Lowmarsh' }
const locker: Delivery = { kind: 'locker', locker: 'L-04' }
const collect: Delivery = { kind: 'collect' }
// deliveryFor takes two pieces of text and gives back a Delivery
const made: Delivery = deliveryFor('12 Weir Road, Lowmarsh', '')
// Every delivery has a kind, and it is one of the three words
const kind: 'post' | 'locker' | 'collect' = deliveryFor('', 'L-04').kind
