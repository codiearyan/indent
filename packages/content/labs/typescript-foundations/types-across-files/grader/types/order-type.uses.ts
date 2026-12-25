import { newOrder, type Order } from '../src/order.ts'

// An order has these five properties
const order: Order = { id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: true }
// Each property has its own type
const id: string = order.id
const blend: string = order.blend
const tins: number = order.tins
const grams: number = order.grams
const express: boolean = order.express
// newOrder gives back an Order
const made: Order = newOrder('OK-3101', 'Golden Yunnan', 2, 250)
