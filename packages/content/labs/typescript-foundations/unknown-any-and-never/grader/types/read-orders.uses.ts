import { readOrders, type CafeOrder } from '../src/cafe.ts'

// Text gives a list of orders
const orders: CafeOrder[] = readOrders('[]')
// Every order in the list is a real one, so it can be read
const blends: string[] = readOrders('[]').map((order) => order.blend)
