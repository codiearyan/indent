// The sighting helpers, by Wystan. Run them with: node src/sightings.js

const sightings = [
  { id: 'S-101', object: 'Saturn', kind: 'planet', observer: 'Nerys', minutes: 25, magnitude: 0.6 },
  { id: 'S-102', object: 'Orion Nebula', kind: 'nebula', observer: 'Wystan', minutes: 40, magnitude: 4 },
  { id: 'S-103', object: 'Jupiter', kind: 'planet', observer: 'Nerys', minutes: 15, magnitude: -2.4 },
  { id: 'S-104', object: 'Pleiades', kind: 'cluster', observer: 'Odalys', minutes: 10, magnitude: 1.6 }
]

// How long we looked, all together.
export function totalMinutes(sightings) {
  return sightings.map((sighting) => sighting.minutes).reduce((total, minutes) => total + minutes)
}

console.log('Minutes:', totalMinutes(sightings))

// The brightest thing of the night. The lower the magnitude, the brighter. I did not choose this.
export function brightest(sightings) {
  sightings.sort((a, b) => a.magnitude - b.magnitude)
  return sightings[0]
}

console.log('Brightest:', brightest(sightings))
console.log('First in the log:', sightings[0].id)

// The names that pass a test, for the sign at the gate.
export function namesWhere(sightings, test) {
  return sightings.map((sighting) => test(sighting) && sighting.object).filter(Boolean)
}

console.log('Planets:', namesWhere(sightings, (sighting) => sighting.kind === 'planet'))
console.log('Long looks:', namesWhere(sightings, (sighting) => sighting.minutes >= 20))

// Who looked for how long. Reduce can do anything.
export function minutesByObserver(sightings) {
  return sightings.reduce((totals, sighting) => {
    totals[sighting.observer] = (totals[sighting.observer] || 0) + sighting.minutes
    return totals
  }, {})
}

console.log('By observer:', minutesByObserver(sightings))
