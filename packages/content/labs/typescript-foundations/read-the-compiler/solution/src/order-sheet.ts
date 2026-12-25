// The order sheet. Run it with: node src/order-sheet.ts
// Check its types with: npm run types
//
// 1. The tins on the shelf
// 2. The line for the packing table
// 3. The shipping for an order
// 4. A line for the receipt
//
// Rafe wrote this in a hurry and Imogen gave it types. Tasks 1 and 2 are lines the compiler
// refuses: fix them. Tasks 3 and 4 are lines Rafe never got to: write them.

export const order = { id: 'OK-1042', blend: 'Hearth Assam', tins: 3, gramsPerTin: 125, zone: 'local' }

export function tinLabel(blend: string, grams: number): string {
  return `${blend}, ${grams} g`
}

export function shippingFor(grams: number, zone: string): number {
  const extra = grams > 1000 ? 200 : 0
  if (zone === 'local') return 295 + extra
  if (zone === 'national') return 450 + extra
  return 1250 + extra
}

// Task 1: The tins on the shelf
// The shelf holds 24 tins of Hearth Assam. This should print the tins after a delivery of 12,
// like this: Tins after the delivery: 36
export const tinsOnShelf: number = 24
const delivered = 12
console.log('Tins after the delivery:', tinsOnShelf + delivered)

// Task 2: The line for the packing table
// The blend and all the grams of the order, like this: To pack: Hearth Assam, 375 g
// The compiler has two things to say about this line.
export const packLine: string = tinLabel(order.blend, order.tins * order.gramsPerTin)
console.log('To pack:', packLine)

// Task 3: The shipping for an order
// Write shipping, the pence it costs to send the whole order. Write the line from export to the
// value, the way tinsOnShelf is written. Then remove the // in front of console.log.
export const shipping: number = shippingFor(order.tins * order.gramsPerTin, order.zone)
console.log('Shipping:', shipping)

// Task 4: A line for the receipt
// The label for the tea, then the shipping, like: Hearth Assam, 375 g, shipping 295
// An order for the zone 'abroad' ends in: , customs form
export function receiptLine(blend: string, grams: number, zone: string): string {
  const line = `${tinLabel(blend, grams)}, shipping ${shippingFor(grams, zone)}`
  if (zone === 'abroad') return `${line}, customs form`
  return line
}

console.log('Receipt:', receiptLine('Hearth Assam', 375, 'local'))
console.log('Receipt:', receiptLine('Morning Keemun', 500, 'abroad'))
