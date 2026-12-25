// What an order is. Run it with: node src/order.ts
// Check the types of all three files with: npm run types
//
// 1. The type of an order (order.ts)
// 2. The packing slip (packing.ts)
// 3. The price of shipping (shipping.ts)
// 4. The courier's bill (packing.ts)
//
// Packing and shipping each kept a copy of this type, and the copies disagreed. From now on an
// order is described here, once, and the other files import it.

// Task 1: The type of an order
// An order has an id, a blend, a number of tins, the grams of the whole parcel, and express, which
// is true or false. newOrder makes one: it works out the grams, and nobody starts out express.
export type Order = {
  id: string
  blend: string
  tins: number
  grams: number
  express: boolean
}

export function newOrder(id: string, blend: string, tins: number, gramsPerTin: number): Order {
  return { id, blend, tins, grams: tins * gramsPerTin, express: false }
}

console.log('New order:', newOrder('OK-2051', 'Hearth Assam', 3, 125))
