// The picking desk. Run it with: node src/picking.ts
// Check its types with: npm run types
//
// 1. The weight of a parcel
// 2. The heavy tins
// 3. A product code in two halves
// 4. The lines of an order
// 5. The lightest and the heaviest
//
// Bryn works with lists all day: the tins in a parcel, the lines of an order. Each function below
// is empty. Give it its parameters, its types and its body. Until you do, the compiler refuses the
// line that calls it, and Node prints undefined.

// Task 1: The weight of a parcel
// Add up the grams of every tin in the parcel. An empty parcel weighs 0.
export function parcelGrams(tinGrams: number[]): number {
  return tinGrams.reduce((total, grams) => total + grams, 0)
}

console.log('Parcel:', parcelGrams([125, 250, 50]))

// Task 2: The heavy tins
// Keep the weights over the limit, in the order they came. Right on the limit is not over it.
export function heavyTins(tinGrams: number[], limit: number): number[] {
  return tinGrams.filter((grams) => grams > limit)
}

console.log('Wrap twice:', heavyTins([125, 250, 500], 200))

// Task 3: A product code in two halves
// HA-250 is a blend code, a dash and the grams in the tin. Give back both halves as a pair: the
// blend code as text, then the grams as a number.
export function splitCode(code: string): [string, number] {
  const [blend, grams] = code.split('-')
  return [blend, Number(grams)]
}

console.log('Code:', splitCode('HA-250'))

// Task 4: The lines of an order
// Each line is a pair: a blend and a number of tins. Turn it into a label, like: Hearth Assam x2
// A blend with 0 tins was taken off the order, so it gets no label.
export function orderLines(lines: [string, number][]): string[] {
  return lines.filter(([, tins]) => tins > 0).map(([blend, tins]) => `${blend} x${tins}`)
}

console.log('Pack:', orderLines([['Hearth Assam', 2], ['Frost Sencha', 0], ['Morning Keemun', 1]]))

// Task 5: The lightest and the heaviest
// Give back a pair: the lightest weight in the list, then the heaviest. An empty list gives two
// zeros.
export function weightRange(tinGrams: number[]): [number, number] {
  if (tinGrams.length === 0) return [0, 0]
  return [Math.min(...tinGrams), Math.max(...tinGrams)]
}

console.log('From and to:', weightRange([125, 500, 50]))
