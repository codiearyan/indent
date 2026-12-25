// Work with any field. Run it with: node src/fields.ts
// Check its types with: npm run types
// Wystan's JavaScript, to read and to run: node src/fields.js
//
// 1. One field of every item
// 2. Sort by a field
// 3. Keep only some fields
// 4. Leave some fields out
//
// Bring each function over from fields.js with its types. All of them work on things of any type,
// and take the name of a field. A name the thing does not have should be refused, and what comes
// back should have the type of what is really in it.

type Booking = { id: string; name: string; seats: number; night: string; email?: string }

const sightings = [
  { id: 'S-101', object: 'Saturn', minutes: 25, magnitude: 0.6 },
  { id: 'S-102', object: 'Orion Nebula', minutes: 40, magnitude: 4 },
  { id: 'S-103', object: 'Jupiter', minutes: 10, magnitude: -2.2 }
]
const booking: Booking = {
  id: 'B-12',
  name: 'Ada Fenn',
  seats: 2,
  night: '2027-03-14',
  email: 'ada@fenn.example'
}

// Task 1: One field of every item
// A list with that field of each item, in the same order. Plucking text gives a list of text, and
// plucking numbers gives a list of numbers.
export function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key])
}

console.log('Objects:', pluck(sightings, 'object'))
console.log('Minutes:', pluck(sightings, 'minutes'))

// Task 2: Sort by a field
// A new list: numbers from low to high, text from A to Z, and equal items in the order they had.
// The list that was passed in stays as it was. A lower magnitude is a brighter object.
export function sortBy<K extends PropertyKey, T extends Record<K, string | number>>(
  items: T[],
  key: K
): T[] {
  return [...items].sort((a, b) => {
    if (a[key] < b[key]) return -1
    if (a[key] > b[key]) return 1
    return 0
  })
}

console.log('Brightest first:', sortBy(sightings, 'magnitude'))
console.log('By name:', sortBy(sightings, 'object'))
console.log('As written down:', sightings)

// Task 3: Keep only some fields
// A new object with the fields that keys names and no others, in the object and in its type.
export function pickFields<T, K extends keyof T>(item: T, keys: K[]): Pick<T, K> {
  const picked = {} as Pick<T, K>
  for (const key of keys) picked[key] = item[key]
  return picked
}

console.log('For the door:', pickFields(booking, ['name', 'seats']))

// Task 4: Leave some fields out
// A new object with every field but the ones that keys names. The object that was passed in keeps
// all of its fields.
export function omitFields<T, K extends keyof T>(item: T, keys: K[]): Omit<T, K> {
  const rest = { ...item }
  for (const key of keys) delete rest[key]
  return rest
}

console.log('For the notice board:', omitFields(booking, ['email']))
console.log('Write to:', booking.email)
