// Your own array methods. Run them with: node src/arrays.ts
// Check their types with: npm run types
// Wystan's JavaScript, to read and to run: node src/arrays.js
//
// 1. Keep the items that pass
// 2. Turn every item into something else
// 3. Find the first one
// 4. Work a list down to one value
// 5. Drop what is missing
//
// Bring each function over from arrays.js with its types. All of them work on a list of anything,
// and the first four do their own looping, without the built-in method that does the same job.
// The compiler, or a line that prints the wrong thing, will show you where Wystan's body needs a
// change.

const sightings = [
  { id: 'S-101', object: 'Saturn', minutes: 25 },
  { id: 'S-102', object: 'Andromeda', minutes: 40 },
  { id: 'S-103', object: 'Ring Nebula', minutes: 15 }
]
const bookings = [
  { id: 'B-12', name: 'Ada Fenn', seats: 2 },
  { id: 'B-13', name: 'Ivo Brandt', seats: 5 }
]

// Task 1: Keep the items that pass
// A new list with the items keep says true for, in the same order. When none pass, the new list is
// empty.
export function filterList<T>(list: T[], keep: (item: T) => boolean): T[] {
  const kept: T[] = []
  for (const item of list) {
    if (keep(item)) kept.push(item)
  }
  return kept
}

console.log('Long looks:', filterList(sightings, (sighting) => sighting.minutes > 20))
console.log('Big groups:', filterList(bookings, (booking) => booking.seats > 6))

// Task 2: Turn every item into something else
// A new list with what change gives back for each item. change gets the item and its position, a
// number that starts at 0.
export function mapList<T, U>(list: T[], change: (item: T, at: number) => U): U[] {
  const changed: U[] = []
  for (let at = 0; at < list.length; at++) {
    changed.push(change(list[at], at))
  }
  return changed
}

console.log('Tonight:', mapList(sightings, (sighting, at) => `${at + 1}. ${sighting.object}`))
console.log('Seats:', mapList(bookings, (booking) => booking.seats))

// Task 3: Find the first one
// The first item that passes the test, or undefined when none does. The item may be anything, a 0
// or an empty text included.
export function findItem<T>(list: T[], test: (item: T) => boolean): T | undefined {
  for (const item of list) {
    if (test(item)) return item
  }
  return undefined
}

console.log('Found:', findItem(bookings, (booking) => booking.name === 'Ivo Brandt'))
console.log('First clear hour:', findItem([40, 0, 15], (cloudPercent) => cloudPercent < 20))

// Task 4: Work a list down to one value
// combine gets the result so far and the next item, and gives back the new result. The first result
// so far is start, whatever start is.
export function reduceList<T, R>(list: T[], combine: (soFar: R, item: T) => R, start: R): R {
  let result = start
  for (const item of list) {
    result = combine(result, item)
  }
  return result
}

console.log('Minutes:', reduceList(sightings, (sum, sighting) => sum + sighting.minutes, 0))
console.log('Initials:', reduceList(bookings, (text, booking) => text + booking.name[0], ''))

// Task 5: Drop what is missing
// isPresent says no to null and undefined, and yes to anything else. compact gives a new list with
// only the items that are present. A cloud reading of 0 is a clear sky, so it stays.
export function isPresent<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined
}

export function compact<T>(list: (T | null | undefined)[]): T[] {
  return list.filter(isPresent)
}

const readings: number[] = compact([40, null, 0, 15])
console.log('Cloud readings:', readings)
