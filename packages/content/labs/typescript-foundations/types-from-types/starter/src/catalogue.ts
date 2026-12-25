// The tin catalogue. Run it with: node src/catalogue.ts
// Check its types with: npm run types
//
// 1. One property of a tin, as text
// 2. The tins of one size
// 3. Changes to a tin
// 4. A new tin, and a label for the shelf
// 5. The stock of every size
//
// Each function below is empty. Write it, and the type its comment names. Make every type from Tin
// itself: Tin changes often, and a copy of it does not. Leave Tin and shelf as they are.

export type Tin = {
  id: string
  blend: string
  size: 50 | 125 | 250
  pence: number
  stock: number
}

const shelf: Tin[] = [
  { id: 'T-1', blend: 'Hearth Assam', size: 125, pence: 650, stock: 14 },
  { id: 'T-2', blend: 'Frost Sencha', size: 50, pence: 720, stock: 4 },
  { id: 'T-3', blend: 'Ember Oolong', size: 50, pence: 890, stock: 0 }
]

// Task 1: One property of a tin, as text
// TinField is a type for the name of any property of a tin. cell gives back the property it is
// asked for, always as text.
export function cell() {}

console.log('Row:', cell(shelf[0], 'blend'), cell(shelf[0], 'size'), cell(shelf[0], 'stock'))

// Task 2: The tins of one size
// Size is a type for the sizes a tin can have. tinsOfSize gives back the tins of one size, without
// the ones that are out of stock.
export function tinsOfSize() {}

console.log('50 g:', tinsOfSize(shelf, 50))

// Task 3: Changes to a tin
// The changes hold any of the properties of a tin, and none of them is required. updateTin gives
// back a new tin with the changes made. The old one stays as it was.
export function updateTin() {}

console.log('Changed:', updateTin(shelf[1], { pence: 690 }))

// Task 4: A new tin, and a label for the shelf
// NewTin is a tin without its id. addTin gives back a new list with that tin at the end. Its id is
// T- and its place in the list, so the fourth tin is T-4.
// ShelfLabel is only the blend and the size of a tin. shelfLabel gives: Hearth Assam, 125 g
export function addTin() {}

export function shelfLabel() {}

console.log('Added:', addTin(shelf, { blend: 'Smoky Lapsang', size: 250, pence: 1150, stock: 6 }))
console.log('Label:', shelfLabel({ blend: 'Smoky Lapsang', size: 250 }))

// Task 5: The stock of every size
// Add up the stock of each size. The result has every size a tin can have, with 0 for a size nobody
// has put on the shelf. Use Size from Task 2, so a new size cannot be forgotten here.
export function stockBySize() {}

console.log('Stock:', stockBySize(shelf))
