import { highest } from '../src/lists.ts'

const orders = [
  { id: 'OK-3001', tins: 2 },
  { id: 'OK-3002', tins: 6 }
]

// score gets an order, and the order that comes back still has its id
const id: string | undefined = highest(orders, (order) => order.tins)?.id
// A list of text gives back text, or undefined
const longest: string | undefined = highest(['Sencha', 'Keemun'], (blend) => blend.length)
