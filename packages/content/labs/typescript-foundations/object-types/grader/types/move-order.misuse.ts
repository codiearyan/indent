import { addTins } from '../src/orders.ts'

const order = addTins({ id: 'OK-1090', tins: 4 }, 1)
// @ts-expect-error: a new id for an order that already has one
order.id = 'OK-1091'
// @ts-expect-error: tins written as text
order.tins = '5'
// @ts-expect-error: an order without its tins
addTins({ id: 'OK-1090' }, 1)
// @ts-expect-error: a call that does not say how many tins to add
addTins({ id: 'OK-1090', tins: 4 })
// @ts-expect-error: extra tins written as text
addTins({ id: 'OK-1090', tins: 4 }, '1')
