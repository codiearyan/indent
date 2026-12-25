import { readOrders } from '../src/cafe.ts'

// @ts-expect-error: the till sends text, so a list that is already read is refused
readOrders([{ blend: 'Hearth Assam', tins: 4 }])
// @ts-expect-error: the result is a list of orders, not a list of text
const asText: string[] = readOrders('[]')
// @ts-expect-error: an order has no grams
readOrders('[]').map((order) => order.grams)
