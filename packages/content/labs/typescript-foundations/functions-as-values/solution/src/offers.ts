// The offers. Run them with: node src/offers.ts
// Check their types with: npm run types
//
// 1. Every label in one style
// 2. A list of price rules
// 3. A numbered packing list
// 4. A rule made to order
// 5. The best offer
//
// Each of these functions is handed other functions, or makes one. Give each its parameters, its
// types and its body. The arrows in the lines below them are fine as they are: the compiler stops
// complaining about them once your parameters have their types.

// Task 1: Every label in one style
// format turns one blend into the text for its tin. labelAll does that for the whole list.
export function labelAll(blends: string[], format: (blend: string) => string): string[] {
  return blends.map((blend) => format(blend))
}

console.log(
  'Labels:',
  labelAll(['Hearth Assam', 'Frost Sencha'], (blend) => blend.toUpperCase())
)

// Task 2: A list of price rules
// A PriceRule takes a price in pence and gives back the new price. Write that type here, above
// the function. applyRules runs the price through every rule, first to last.
export type PriceRule = (pence: number) => number

export function applyRules(pence: number, rules: PriceRule[]): number {
  let price = pence
  for (const rule of rules) price = rule(price)
  return price
}

console.log('Price:', applyRules(1250, [(pence) => pence - 50, (pence) => pence / 2]))

// Task 3: A numbered packing list
// format gets a line and its place in the list, counting from 1. It always gets both, but a
// style may ignore the place.
export function numbered(
  lines: string[],
  format: (line: string, place: number) => string
): string[] {
  return lines.map((line, i) => format(line, i + 1))
}

console.log('List:', numbered(['Assam', 'Sencha'], (line, place) => `${place}. ${line}`))
console.log('List:', numbered(['Assam', 'Sencha'], (line) => `- ${line}`))
console.log(
  'List:',
  numbered(['Assam', 'Sencha'], (line, place) => (place > 1 ? `then ${line}` : `first ${line}`))
)

// Task 4: A rule made to order
// percentOff(10) is not a price. It is a PriceRule that takes 10 percent off whatever price it
// gets, rounded to a whole penny.
export function percentOff(percent: number): PriceRule {
  return (pence) => Math.round((pence * (100 - percent)) / 100)
}

console.log('Rule:', percentOff(10))
// The next line calls the rule you gave back. Take away its // once there is one.
console.log('Offer:', percentOff(10)(1250))

// Task 5: The best offer
// Each rule gets the full price, and the lowest result wins. A customer never pays more than the
// full price.
export function bestPrice(pence: number, rules: PriceRule[]): number {
  let best = pence
  for (const rule of rules) best = Math.min(best, rule(pence))
  return best
}

console.log('Best:', bestPrice(1250, [percentOff(10), (pence) => pence - 50]))
