import { highest } from '../src/lists.ts'

const orders = [{ id: 'OK-3001', tins: 2 }]

// @ts-expect-error: a score is a number, not text
highest(orders, (order) => order.id)
// @ts-expect-error: a score for text does not fit a list of orders
highest(orders, (blend: string) => blend.length)
// @ts-expect-error: what comes back is the order, not its score
const score: number | undefined = highest(orders, (order) => order.tins)
// @ts-expect-error: a list may be empty, so the result may be undefined
const always: { id: string; tins: number } = highest(orders, (order) => order.tins)
