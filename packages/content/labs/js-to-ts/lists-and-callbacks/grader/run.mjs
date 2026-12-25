// Each export takes the learner's function and uses it the way Check's own code would.
const sighting = (id, object, kind, observer, minutes, magnitude) => ({
  id,
  object,
  kind,
  observer,
  minutes,
  magnitude
})
const log = () => [
  sighting('S-201', 'Whirlpool Galaxy', 'galaxy', 'Wystan', 55, 8.4),
  sighting('S-202', 'Venus', 'planet', 'Tove', 5, -4.1),
  sighting('S-203', 'Beehive', 'cluster', 'Tove', 20, 3.7)
]

export const lowest = (brightest) => brightest(log())?.object
export const faint = (brightest) =>
  brightest([
    sighting('S-201', 'Whirlpool Galaxy', 'galaxy', 'Wystan', 55, 8.4),
    sighting('S-204', 'Uranus', 'planet', 'Tove', 30, 5.7)
  ])?.object
export const tie = (brightest) =>
  brightest([
    sighting('S-211', 'Venus', 'planet', 'Tove', 30, -4.1),
    sighting('S-212', 'Venus', 'planet', 'Odalys', 45, -4.1)
  ])?.id
export const nothingSeen = (brightest) => String(brightest([]))
export const order = (brightest) => {
  const list = log()
  brightest(list)
  return list.map((entry) => entry.id)
}

export const quickLooks = (namesWhere) => namesWhere(log(), (entry) => entry.minutes <= 20)
export const everyName = (namesWhere) => namesWhere(log(), () => true)
export const noNames = (namesWhere) => namesWhere(log(), (entry) => entry.kind === 'nebula')
