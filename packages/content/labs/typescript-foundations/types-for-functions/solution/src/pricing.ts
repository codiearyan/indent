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
export function tinPrice(grams: number, pencePer100g: number): number {
  return Math.round((grams * pencePer100g) / 100)
}

console.log('Price:', tinPrice(125, 800))

// Task 2: A label with a usual size
export function tinLabel(blend: string, grams: number = 100): string {
  return `${blend}, ${grams} g`
}

console.log('Label:', tinLabel('Hearth Assam', 250))
console.log('Label:', tinLabel('Morning Keemun'))

// Task 3: Shipping by weight
export function shippingFor(grams: number, express: boolean): number {
  const extra = express ? 350 : 0
  if (grams <= 500) return 295 + extra
  if (grams <= 2000) return 450 + extra
  return 900 + extra
}

console.log('Shipping:', shippingFor(750, true))

// Task 4: The whole order
export function orderTotal(
  grams: number,
  pencePer100g: number,
  express: boolean,
  voucher?: number
): number {
  const total = tinPrice(grams, pencePer100g) + shippingFor(grams, express)
  if (voucher === undefined) return total
  return Math.max(0, total - voucher)
}

console.log('Total:', orderTotal(125, 800, false))
console.log('Total:', orderTotal(125, 800, false, 500))
