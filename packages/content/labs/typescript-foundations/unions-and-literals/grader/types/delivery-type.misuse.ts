import { deliveryFor, type Delivery } from '../src/delivery.ts'

// @ts-expect-error: a locker delivery without its locker is refused
const noLocker: Delivery = { kind: 'locker' }
// @ts-expect-error: a post delivery has no locker
const mixed: Delivery = { kind: 'post', address: '12 Weir Road, Lowmarsh', locker: 'L-04' }
// @ts-expect-error: a kind the shop does not have is refused
const drone: Delivery = { kind: 'drone' }
// @ts-expect-error: a locker is text like 'L-04', not a number
deliveryFor('', 4)
