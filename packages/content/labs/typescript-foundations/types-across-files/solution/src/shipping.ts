// What the courier charges. Run it with: node src/shipping.ts
// Check the types of all three files with: npm run types
//
// 1. The type of an order (order.ts)
// 2. The packing slip (packing.ts)
// 3. The price of shipping (shipping.ts)
// 4. The courier's bill (packing.ts)
//
// Your imports go here, at the top of the file, above the first task.
import type { Order } from './order.ts'

// Task 3: The price of shipping
// The courier charges 295 pence for every 1000 g. A part of 1000 g counts as a whole one, so 1001 g
// is charged as 2000 g. Express doubles the price.
export function shippingFor(order: Order): number {
  const pence = Math.ceil(order.grams / 1000) * 295
  return order.express ? pence * 2 : pence
}

const parcel = { id: 'OK-2053', blend: 'Ember Oolong', tins: 9, grams: 1125, express: false }
console.log('Shipping:', shippingFor(parcel))
