// The list helpers. Run them with: node src/lists.ts
// Check their types with: npm run types
//
// 1. The first of any list
// 2. Find by id
// 3. A result, good or bad
// 4. The highest of any list
//
// Each function below is empty. Give it its parameters, its types and its body. The lines under
// it use what comes back as its own type, so they only compile when that type is not lost.

// Task 1: The first of any list
// The first item, or undefined for an empty list. Whatever kind of thing goes in comes out.
export function firstOf<T>(items: T[]): T | undefined {
  return items[0]
}

console.log('First:', firstOf(['Hearth Assam', 'Frost Sencha'])?.toUpperCase())
console.log('First:', firstOf([125, 250])?.toFixed(1))

// Task 2: Find by id
// The thing in the list with that id, or undefined when there is none. It finds orders, customers
// and anything else that has an id.
export function byId<T extends { id: string }>(items: T[], id: string): T | undefined {
  return items.find((item) => item.id === id)
}

const orders = [
  { id: 'OK-1042', tins: 3 },
  { id: 'OK-1043', tins: 4 }
]
const customers = [{ id: 'C-7', name: 'Wren Ashby' }]
console.log('Tins:', byId(orders, 'OK-1043')?.tins)
console.log('Customer:', byId(customers, 'C-7')?.name)

// Task 3: A result, good or bad
// Write the type Result<T> here, above the function. A good result has ok: true and a value. A
// bad one has ok: false and a reason. parseTins reads a whole number of tins, 1 or more.
export type Result<T> = { ok: true; value: T } | { ok: false; reason: string }

export function parseTins(text: string): Result<number> {
  const tins = Number(text)
  if (Number.isInteger(tins) && tins >= 1) return { ok: true, value: tins }
  return { ok: false, reason: `"${text}" is not a number of tins` }
}

console.log('Good:', parseTins('3'))
console.log('Bad:', parseTins('a few'))

// Task 4: The highest of any list
// score turns one item into a number. The item with the highest score comes back. The first one
// wins a tie, and an empty list gives undefined.
export function highest<T>(items: T[], score: (item: T) => number): T | undefined {
  let best: T | undefined
  let bestScore = -Infinity
  for (const item of items) {
    const itemScore = score(item)
    if (itemScore > bestScore) {
      best = item
      bestScore = itemScore
    }
  }
  return best
}

const tins = [
  { blend: 'Hearth Assam', grams: 125 },
  { blend: 'Ember Oolong', grams: 500 }
]
console.log('Heaviest:', highest(tins, (tin) => tin.grams)?.blend)
console.log('Longest:', highest(['Assam', 'Oolong'], (blend) => blend.length))
