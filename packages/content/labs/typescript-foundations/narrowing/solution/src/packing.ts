// The packing desk. Run it with: node src/packing.ts
// Check its types with: npm run types
//
// 1. One tidy ref
// 2. How many tins to pack
// 3. What the shelf label says
// 4. Where the parcel goes
//
// Every function here gets a value that can be one of a few kinds, and has to find out which one
// it is holding before it uses it. The shapes the tasks share are right below.

export type TinLine = { blend: string; tins: number }
export type Sampler = { samples: string[]; boxes: number }
export type Delivery =
  | { kind: 'post'; address: string }
  | { kind: 'locker'; locker: string }
  | { kind: 'collect' }

// Task 1: One tidy ref
// An old ref is a number and gets four digits: OK-0977. A new ref is text, the way somebody typed
// it, and loses the spaces around it and gets capitals: OK-1042.
export function tidyRef(ref: string | number): string {
  if (typeof ref === 'number') return `OK-${String(ref).padStart(4, '0')}`
  return ref.trim().toUpperCase()
}

console.log('Ref:', tidyRef(977))
console.log('Ref:', tidyRef(' ok-1042 '))

// Task 2: How many tins to pack
// A line of an order is tins of one blend, or sampler boxes with one small tin of each sample.
export function countLine(line: TinLine | Sampler): number {
  if ('samples' in line) return line.samples.length * line.boxes
  return line.tins
}

console.log('Tins:', countLine({ blend: 'Hearth Assam', tins: 3 }))
console.log('Tins:', countLine({ samples: ['Ember Oolong', 'Frost Sencha', 'Hearth Assam'], boxes: 2 }))

// Task 3: What the shelf label says
// null: not counted, 0: sold out, 1 to 5: how many are left and reorder, more: how many are left.
export function shelfText(blend: string, count: number | null): string {
  if (count === null) return `${blend}: not counted`
  if (count === 0) return `${blend}: sold out`
  if (count <= 5) return `${blend}: ${count} left, reorder`
  return `${blend}: ${count} left`
}

console.log('Shelf:', shelfText('Hearth Assam', 12))
console.log('Shelf:', shelfText('Ember Oolong', 0))
console.log('Shelf:', shelfText('Frost Sencha', null))

// Task 4: Where the parcel goes
// The tidy ref, a colon and the way the parcel goes. The day Oakhollow adds a fourth kind of
// delivery, the compiler should refuse this function until it handles the new one.
export function deliveryText(ref: string | number, delivery: Delivery): string {
  const label = tidyRef(ref)
  switch (delivery.kind) {
    case 'post':
      return `${label}: post to ${delivery.address}`
    case 'locker':
      return `${label}: locker ${delivery.locker}`
    case 'collect':
      return `${label}: collect at the shop`
  }
}

console.log('Parcel:', deliveryText(' ok-1042 ', { kind: 'post', address: '4 Mill Lane, Bramwell' }))
console.log('Parcel:', deliveryText(977, { kind: 'locker', locker: 'L-17' }))
console.log('Parcel:', deliveryText('OK-1043', { kind: 'collect' }))
