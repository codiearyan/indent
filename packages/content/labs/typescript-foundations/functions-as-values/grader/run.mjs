// Each export takes the learner's function and uses it the way Check's own code would.

/** Infinity, and undefined inside a list, cannot travel back to Check, so they go as their names. */
const shown = (v) => {
  if (Array.isArray(v)) return v.map(shown)
  return v === undefined || v === Infinity ? String(v) : v
}

export const samples = (labelAll) =>
  shown(
    labelAll(['Smoky Lapsang', 'Morning Keemun', 'Ember Oolong'], (blend) => `${blend}, sample`)
  )
export const noBlends = (labelAll) => labelAll([], (blend) => blend)

export const wrapThenDouble = (applyRules) =>
  applyRules(900, [(pence) => pence + 150, (pence) => pence * 2, (pence) => pence - 1])
export const noRules = (applyRules) => applyRules(990, [])

export const places = (numbered) =>
  shown(numbered(['Keemun', 'Oolong', 'Keemun'], (line, place) => `${line} (${place})`))
export const linesOnly = (numbered) =>
  shown(numbered(['Morning Keemun'], (line) => line.toUpperCase()))

export const tenOff = (percentOff) => percentOff(10)(2450)
export const roundedUp = (percentOff) => percentOff(15)(995)
export const twoRules = (percentOff) => {
  const small = percentOff(5)
  const large = percentOff(50)
  return shown([small(1000), large(1000), small(2000)])
}

export const oneRule = (bestPrice) => bestPrice(800, [(pence) => pence - 80])
export const threeRules = (bestPrice) =>
  shown(
    bestPrice(1300, [(pence) => pence - 100, (pence) => pence * 0.75, (pence) => pence - 200])
  )
export const noOffers = (bestPrice) => shown(bestPrice(640, []))
export const dearer = (bestPrice) =>
  shown(bestPrice(700, [(pence) => pence + 150, (pence) => pence * 2]))
