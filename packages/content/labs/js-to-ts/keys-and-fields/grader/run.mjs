import { isDeepStrictEqual } from 'node:util'

// Each export takes the learner's function and uses it the way Check's own code would. These look
// at what the function was given, after the call: the same things, in the same order.
const keeps = (item, use) => {
  const before = structuredClone(item)
  use(item)
  return isDeepStrictEqual(item, before)
}

export const keepsList = (sortBy) =>
  keeps([{ seats: 5 }, { seats: 1 }, { seats: 3 }], (list) => sortBy(list, 'seats'))

export const keepsItem = (fieldsOf) =>
  keeps({ id: 'T-1', name: 'Old Brass', apertureMm: 200 }, (item) => fieldsOf(item, ['name']))

export const stillHas = (omitFields) =>
  Object.keys(omitFields({ id: 'T-1', name: 'Old Brass', apertureMm: 200 }, ['name'])).sort()
