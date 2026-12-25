// The packing table. Run it with: node src/packing.ts
// Check the types of all three files with: npm run types
//
// 1. The type of an order (order.ts)
// 2. The packing slip (packing.ts)
// 3. The price of shipping (shipping.ts)
// 4. The courier's bill (packing.ts)
//
// Your imports go here, at the top of the file, above the first task.

const today = [
  { id: 'OK-2051', blend: 'Hearth Assam', tins: 3, grams: 375, express: true },
  { id: 'OK-2052', blend: 'Frost Sencha', tins: 2, grams: 100, express: false }
]

// Task 2: The packing slip
// One line for the box, like: OK-2052: 2 x Frost Sencha, 100 g
// An express order has the word EXPRESS and a space in front. Import the type of an order.
export function packingSlip() {}

console.log('Slip:', packingSlip(today[0]))
console.log('Slip:', packingSlip(today[1]))

// Task 4: The courier's bill
// A list of lines: the id and the shipping of each order, like OK-2052: 295, and then the total.
// The courier changes the prices often, so import shippingFor and leave its rules in shipping.ts.
export function courierBill() {}

console.log('Bill:', courierBill(today))
