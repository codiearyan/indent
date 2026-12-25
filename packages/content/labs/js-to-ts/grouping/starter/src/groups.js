// Wystan's grouping helpers. Run them with: node src/groups.js
// The wall screen by the door is built from these. W.

const sightings = [
  { id: 'S-101', object: 'Saturn', kind: 'planet' },
  { id: 'S-102', object: 'Andromeda', kind: 'galaxy' },
  { id: 'S-103', object: 'Mars', kind: 'planet' },
  { id: 'S-104', object: 'Saturn', kind: 'planet' }
]

// Two lists: what passes, and the rest.
export function partition(list, test) {
  const halves = [[], []]
  for (const item of list) {
    halves[test(item) ? 0 : 1].push(item)
  }
  return halves
}

console.log('Long and short:', partition([25, 40, 15, 10], (minutes) => minutes >= 20))

// One item for each key: the first that has it.
export function uniqueBy(list, toKey) {
  const seen = {}
  const unique = []
  for (const item of list) {
    const key = toKey(item)
    if (!seen[key]) {
      seen[key] = true
      unique.push(item)
    }
  }
  return unique
}

console.log('Objects seen:', uniqueBy(sightings, (sighting) => sighting.object))
console.log('Seats taken:', uniqueBy([7, '7', 7], (seat) => seat))

// Every item under its key, to look it up later.
export function keyBy(list, toKey) {
  const byKey = {}
  for (const item of list) {
    byKey[toKey(item)] = item
  }
  return byKey
}

console.log('By id:', keyBy(sightings, (sighting) => sighting.id))

// How many items each key has.
export function countBy(list, toKey) {
  const counts = {}
  for (const item of list) {
    const key = toKey(item)
    counts[key] = (counts[key] || 0) + 1
  }
  return counts
}

console.log('How many:', countBy(sightings, (sighting) => sighting.kind))

// Every item in the group of its key.
export function groupBy(list, toKey) {
  const groups = {}
  for (const item of list) {
    const key = toKey(item)
    if (!groups[key]) groups[key] = []
    groups[key].push(item)
  }
  return groups
}

// One line of the wall screen.
export function screenLine(list, kind) {
  const groups = groupBy(list, (sighting) => sighting.kind)
  return `${kind}: ${groups[kind].map((sighting) => sighting.object).join(', ')}`
}

console.log('By kind:', groupBy(sightings, (sighting) => sighting.kind))
console.log(screenLine(sightings, 'planet'))

// This one stops the whole screen. There is always a nebula, so it does not matter. W.
// console.log(screenLine(sightings, 'nebula'))
