// The orders. Run it with: node src/orders.ts
// Check its types with: npm run types
//
// 1. The grams in an order line
// 2. The slip in the parcel
// 3. More tins, same order
// 4. The whole parcel
//
// Orders, lines and parcels are all objects here. Each function below is empty. Give it its
// parameters, its types and its body. Until you do, the compiler refuses the line that calls it,
// and Node prints undefined.

// Task 1: The grams in an order line
// A line says how many tins, and how many grams each tin holds.
export function lineGrams(line: { tins: number; gramsPerTin: number }): number {
  return line.tins * line.gramsPerTin
}

console.log('Line:', lineGrams({ tins: 3, gramsPerTin: 125 }))

// Task 2: The slip in the parcel
// The order id, and the gift note when there is one, like: Order OK-1042, note: Happy birthday
// Most orders have no note, and some have an empty one. Their slip is just: Order OK-1043
export function slipText(order: { id: string; giftNote?: string }): string {
  if (order.giftNote === undefined || order.giftNote === '') return `Order ${order.id}`
  return `Order ${order.id}, note: ${order.giftNote}`
}

console.log('Slip:', slipText({ id: 'OK-1042', giftNote: 'Happy birthday' }))
console.log('Slip:', slipText({ id: 'OK-1043' }))

// Task 3: More tins, same order
// Give back a new order with the extra tins added. The order that came in stays as it was, and
// nobody may change the id of the new one.
export function addTins(
  order: { readonly id: string; tins: number },
  extraTins: number
): { readonly id: string; tins: number } {
  return { ...order, tins: order.tins + extraTins }
}

const firstOrder = { id: 'OK-1042', tins: 3 }
console.log('With 2 more:', addTins(firstOrder, 2))
console.log('Still the same:', firstOrder)

// Task 4: The whole parcel
// Add up the grams of every line, with your lineGrams. The parcel says which order it is for, what
// it weighs, and whether it is heavy: over 2000 g.
export function parcelFor(
  orderId: string,
  lines: { tins: number; gramsPerTin: number }[]
): { orderId: string; grams: number; heavy: boolean } {
  let grams = 0
  for (const line of lines) grams += lineGrams(line)
  return { orderId, grams, heavy: grams > 2000 }
}

console.log('Parcel:', parcelFor('OK-1042', [{ tins: 3, gramsPerTin: 125 }, { tins: 1, gramsPerTin: 50 }]))
