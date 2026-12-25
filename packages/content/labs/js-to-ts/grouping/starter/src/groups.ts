// Sorting into groups. Run it with: node src/groups.ts
// Check its types with: npm run types
// Wystan's JavaScript, to read and to run: node src/groups.js
//
// 1. Split a list in two
// 2. One of each
// 3. Look things up by a key
// 4. Count each kind
// 5. Sort into groups, for the wall screen
//
// Bring each function over from groups.js with its types. All but the last work on a list of
// anything, and the callback says under which key an item belongs. Wystan keeps his keys in plain
// objects. The compiler has questions about that.

type Kind = 'planet' | 'galaxy' | 'nebula' | 'cluster'
type Sighting = { id: string; object: string; kind: Kind }

const sightings: Sighting[] = [
  { id: 'S-101', object: 'Saturn', kind: 'planet' },
  { id: 'S-102', object: 'Andromeda', kind: 'galaxy' },
  { id: 'S-103', object: 'Mars', kind: 'planet' },
  { id: 'S-104', object: 'Saturn', kind: 'planet' }
]

// Task 1: Split a list in two
// Always exactly two lists: first the items that pass the test, then the rest. Both keep the order,
// and either may be empty.
export function partition() {}

console.log('Long and short:', partition([25, 40, 15, 10], (minutes) => minutes >= 20))

// Task 2: One of each
// The first item for each key, in order. A key may be of any type, and the number 7 is another key
// than the text '7'.
export function uniqueBy() {}

console.log('Objects seen:', uniqueBy(sightings, (sighting) => sighting.object))
console.log('Seats taken:', uniqueBy([7, '7', 7], (seat) => seat))

// Task 3: Look things up by a key
// A Map from each key to its item. When two items share a key, the later one stays.
export function keyBy() {}

console.log('By id:', keyBy(sightings, (sighting) => sighting.id))

// Task 4: Count each kind
// An object with a count for every key that came up. A key that never came up is not in it, and the
// type says so.
export function countBy() {}

console.log('How many:', countBy(sightings, (sighting) => sighting.kind))

// Task 5: Sort into groups, for the wall screen
// groupBy gives an object with a list of items for every key that came up. screenLine gives the
// line of one kind, with its objects in order, like: planet: Saturn, Mars, Saturn
// A kind nobody saw tonight still gets a line, like: nebula: none
export function groupBy() {}

export function screenLine() {}

console.log('By kind:', groupBy(sightings, (sighting) => sighting.kind))
console.log(screenLine(sightings, 'planet'))
console.log(screenLine(sightings, 'nebula'))
