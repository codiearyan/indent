// The price list. Run it with: node src/pricing.ts
// Check its types with: npm run types
//
// 1. The price of a tin
// 2. A label with a usual size
// 3. Shipping by weight
// 4. The whole order
//
// Each function below is empty. Give it its parameters, its types and its body. Until you do, the
// compiler refuses the line that calls it, and Node prints undefined.

// Task 1: The price of a tin
// 125 g of a tea that costs 800 pence per 100 g comes to 1000 pence. Round to a whole penny.
export function tinPrice() {}

console.log('Price:', tinPrice(125, 800))

// Task 2: A label with a usual size
// The blend, a comma and the grams, like: Hearth Assam, 250 g
// Most tins hold 100 g, so a call that leaves the grams out labels a 100 g tin.
export function tinLabel() {}

console.log('Label:', tinLabel('Hearth Assam', 250))
console.log('Label:', tinLabel('Morning Keemun'))

// Task 3: Shipping by weight
// Up to and including 500 g costs 295 pence, up to and including 2000 g costs 450, and anything
// heavier 900. Express adds 350 to any of them.
export function shippingFor() {}

console.log('Shipping:', shippingFor(750, true))

// Task 4: The whole order
// The price of the tea plus its shipping, less a voucher when there is one. Most orders have no
// voucher. Call tinPrice and shippingFor inside it. An order never costs less than 0.
export function orderTotal() {}

console.log('Total:', orderTotal(125, 800, false))
console.log('Total:', orderTotal(125, 800, false, 500))
