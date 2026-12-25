// The stock count. Run it with: node src/stock.ts
// Check its types with: npm run types, which reads the settings in tsconfig.json
//
// 1. How many tins to order
// 2. A note for a low shelf
// 3. A count from the scanner
// 4. The next shelf to count
//
// Rafe switched the strict checks off in tsconfig.json, so the compiler lets nearly anything pass
// in this file. Each task switches one check on and fills in the function that needs it.

export type Shelf = { blend: string; tins: number; reorderAt: number }

const sencha: Shelf = { blend: 'Frost Sencha', tins: 3, reorderAt: 5 }
const assam: Shelf = { blend: 'Hearth Assam', tins: 20, reorderAt: 5 }

// Task 1: How many tins to order
// Setting: noImplicitAny. The tins it takes to bring a shelf up to a target. A shelf that has
// enough already needs 0.
export function tinsToOrder(shelf: Shelf, target: number): number {
  return Math.max(0, target - shelf.tins)
}

console.log('Order:', tinsToOrder(sencha, 12))

// Task 2: A note for a low shelf
// Setting: strictNullChecks. A shelf is low when it has fewer tins than its reorderAt, and gets a
// note like: Reorder Frost Sencha
// A shelf that is not low gets undefined. A blend without a shelf gets: No shelf for Smoky Lapsang
export function reorderNote(shelves: Shelf[], blend: string): string | undefined {
  const shelf = shelves.find((shelf) => shelf.blend === blend)
  if (shelf === undefined) return `No shelf for ${blend}`
  if (shelf.tins < shelf.reorderAt) return `Reorder ${blend}`
  return undefined
}

console.log('Note:', reorderNote([sencha, assam], 'Frost Sencha'))
console.log('Note:', reorderNote([sencha, assam], 'Hearth Assam'))
console.log('Note:', reorderNote([sencha, assam], 'Smoky Lapsang'))

// Task 3: A count from the scanner
// Setting: strict. The scanner sends a count as JSON text, and the line for it is like:
// Hearth Assam: 12 tins
// Text that is JSON always has a blend and its tins. When JSON.parse throws, the line is
// Could not read the count: and then the message of the error.
export function countLine(text: string): string {
  try {
    const count: { blend: string; tins: number } = JSON.parse(text)
    return `${count.blend}: ${count.tins} tins`
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    return `Could not read the count: ${reason}`
  }
}

console.log('Scan:', countLine('{"blend":"Hearth Assam","tins":12}'))
console.log('Scan:', countLine('{"blend":'))

// Task 4: The next shelf to count
// Setting: noUncheckedIndexedAccess. Bryn counts one blend a day, in the order of the list. After
// the last blend comes the first one again. A blend that is not on the list is followed by the
// first one too. An empty list gives: Nothing to count
export function nextToCount(blends: string[], last: string): string {
  const next = blends[blends.indexOf(last) + 1]
  if (next !== undefined) return next
  return blends[0] ?? 'Nothing to count'
}

console.log('Next:', nextToCount(['Frost Sencha', 'Hearth Assam'], 'Frost Sencha'))
console.log('Next:', nextToCount(['Frost Sencha', 'Hearth Assam'], 'Hearth Assam'))
