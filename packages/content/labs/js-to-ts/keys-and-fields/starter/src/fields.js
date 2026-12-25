// The field helpers, by Wystan. Run them with: node src/fields.js
// One helper for any list and any field. Spell the field right and they are flawless. W.

const sightings = [
  { id: 'S-101', object: 'Saturn', minutes: 25, magnitude: 0.6 },
  { id: 'S-102', object: 'Orion Nebula', minutes: 40, magnitude: 4 },
  { id: 'S-103', object: 'Jupiter', minutes: 10, magnitude: -2.2 }
]
const booking = {
  id: 'B-12',
  name: 'Ada Fenn',
  seats: 2,
  night: '2027-03-14',
  email: 'ada@fenn.example'
}

// One field of every item.
export function pluck(items, key) {
  return items.map((item) => item[key])
}

console.log('Objects:', pluck(sightings, 'object'))
console.log('Typed in a hurry:', pluck(sightings, 'minuts'))

// The list in order of one field, lowest first.
export function sortBy(items, key) {
  return items.sort((a, b) => a[key] - b[key])
}

console.log('Brightest first:', pluck(sortBy(sightings, 'magnitude'), 'object'))
console.log('By name:', pluck(sortBy(sightings, 'object'), 'object'))
console.log('As written down:', pluck(sightings, 'id'))

// Only the fields you ask for.
export function pickFields(item, keys) {
  const picked = {}
  for (const key of keys) picked[key] = item[key]
  return picked
}

console.log('For the door:', pickFields(booking, ['name', 'seats']))

// Everything but the fields you name.
export function omitFields(item, keys) {
  for (const key of keys) delete item[key]
  return item
}

console.log('For the notice board:', omitFields(booking, ['email']))
console.log('Write to:', booking.email)
