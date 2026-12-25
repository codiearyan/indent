// The sighting helpers, in TypeScript. Run them with: node src/sightings.ts
// Check their types with: npm run types
// Wystan's originals are in src/sightings.js. Run them with: node src/sightings.js
//
// 1. All the minutes
// 2. The brightest one
// 3. Names for the sign
// 4. Minutes for each observer
//
// Bring each function over from src/sightings.js, with its types, and deal with what turns up. The
// type and the log right below are for every task. The lower a magnitude, the brighter the object.

export type Sighting = {
  id: string
  object: string
  kind: 'planet' | 'galaxy' | 'nebula' | 'cluster'
  observer: string
  minutes: number
  magnitude: number
}

const sightings: Sighting[] = [
  { id: 'S-101', object: 'Saturn', kind: 'planet', observer: 'Nerys', minutes: 25, magnitude: 0.6 },
  { id: 'S-102', object: 'Orion Nebula', kind: 'nebula', observer: 'Wystan', minutes: 40, magnitude: 4 },
  { id: 'S-103', object: 'Jupiter', kind: 'planet', observer: 'Nerys', minutes: 15, magnitude: -2.4 },
  { id: 'S-104', object: 'Pleiades', kind: 'cluster', observer: 'Odalys', minutes: 10, magnitude: 1.6 }
]

// Task 1: All the minutes
// The minutes of every sighting, added up. A night of clouds has no sightings, and 0 minutes.
export function totalMinutes(sightings: Sighting[]): number {
  return sightings.reduce((total, sighting) => total + sighting.minutes, 0)
}

console.log('Minutes:', totalMinutes(sightings))
console.log('Minutes:', totalMinutes([]))

// Task 2: The brightest one
// The sighting with the lowest magnitude. A night of clouds has none. The log keeps its order, so
// the first in the log is S-101 before and after.
export function brightest(sightings: readonly Sighting[]): Sighting | undefined {
  let best: Sighting | undefined
  for (const sighting of sightings) {
    if (best === undefined || sighting.magnitude < best.magnitude) best = sighting
  }
  return best
}

console.log('Brightest:', brightest(sightings))
console.log('First in the log:', sightings[0].id)

// Task 3: Names for the sign
// The object of every sighting that passes the test. The caller brings the test, a function.
export function namesWhere(
  sightings: Sighting[],
  test: (sighting: Sighting) => boolean
): string[] {
  return sightings.filter(test).map((sighting) => sighting.object)
}

console.log('Planets:', namesWhere(sightings, (sighting) => sighting.kind === 'planet'))
console.log('Long looks:', namesWhere(sightings, (sighting) => sighting.minutes >= 20))

// Task 4: Minutes for each observer
// An object with the observers as its keys and their minutes, added up, as its values.
export function minutesByObserver(sightings: Sighting[]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const { observer, minutes } of sightings) {
    totals[observer] = (totals[observer] ?? 0) + minutes
  }
  return totals
}

console.log('By observer:', minutesByObserver(sightings))
