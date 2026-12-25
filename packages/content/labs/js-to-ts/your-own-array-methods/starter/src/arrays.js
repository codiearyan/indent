// Wystan's own array methods. Run them with: node src/arrays.js
// Written before I trusted the built-in ones. They work on a list of anything. W.

const sightings = [
  { id: 'S-101', object: 'Saturn', minutes: 25 },
  { id: 'S-102', object: 'Andromeda', minutes: 40 },
  { id: 'S-103', object: 'Ring Nebula', minutes: 15 }
]
const bookings = [
  { id: 'B-12', name: 'Ada Fenn', seats: 2 },
  { id: 'B-13', name: 'Ivo Brandt', seats: 5 }
]

// The items that pass. Nothing passed means there is no list to give.
export function filterList(list, keep) {
  const kept = []
  for (const item of list) {
    if (keep(item)) kept.push(item)
  }
  return kept.length > 0 ? kept : null
}

console.log('Long looks:', filterList(sightings, (sighting) => sighting.minutes > 20))
console.log('Big groups:', filterList(bookings, (booking) => booking.seats > 6))

// Every item turned into something else.
export function mapList(list, change) {
  const changed = []
  for (const at in list) {
    changed.push(change(list[at], at))
  }
  return changed
}

console.log('Tonight:', mapList(sightings, (sighting, at) => `${at + 1}. ${sighting.object}`))
console.log('Seats:', mapList(bookings, (booking) => booking.seats))

// The first item that passes the test.
export function findItem(list, test) {
  let found = null
  for (const item of list) {
    if (!found && test(item)) found = item
  }
  return found
}

console.log('Found:', findItem(bookings, (booking) => booking.name === 'Ivo Brandt'))
console.log('First clear hour:', findItem([40, 0, 15], (cloudPercent) => cloudPercent < 20))

// A whole list worked down to one value.
export function reduceList(list, combine, start) {
  let result = start || 0
  for (const item of list) {
    result = combine(result, item)
  }
  return result
}

console.log('Minutes:', reduceList(sightings, (sum, sighting) => sum + sighting.minutes, 0))
console.log('Initials:', reduceList(bookings, (text, booking) => text + booking.name[0], ''))

// Is there anything there?
export function isPresent(value) {
  return Boolean(value)
}

// The list without its gaps.
export function compact(list) {
  return filterList(list, isPresent)
}

console.log('Cloud readings:', compact([40, null, 0, 15]))
