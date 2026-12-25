import { addTins } from '../src/orders.ts'

const order = addTins({ id: 'OK-1090', tins: 4 }, 1)
// The new order has an id that can be read
const id: string = order.id
// Its tins are a number that may still change
order.tins = order.tins + 1
