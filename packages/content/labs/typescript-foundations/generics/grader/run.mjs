// Each export takes the learner's function and uses it the way Check's own code would.

/** Neither undefined nor -Infinity can travel back to Check, so they go as their names. */
const shown = (v) => (v === undefined || v === -Infinity ? String(v) : v)

export const firstOfNone = (firstOf) => shown(firstOf([]))
export const firstOfTwice = (firstOf) => {
  const blends = ['Morning Keemun', 'Smoky Lapsang']
  firstOf(blends)
  return blends
}

export const byIdNone = (byId) => shown(byId([{ id: 'OK-3001', tins: 1 }], 'OK-9999'))

/** A reason is the learner's own words, so only whether there is one is compared. */
const outcome = (r) =>
  r?.ok === false && typeof r.reason === 'string' && r.reason.trim() !== ''
    ? 'a bad result with a reason'
    : shown(r)
export const zero = (parseTins) => outcome(parseTins('0'))
export const below = (parseTins) => outcome(parseTins('-2'))
export const half = (parseTins) => outcome(parseTins('2.5'))
export const words = (parseTins) => outcome(parseTins('6 tins'))
export const empty = (parseTins) => outcome(parseTins(''))

const orders = () => [
  { id: 'OK-3001', tins: 2 },
  { id: 'OK-3002', tins: 9 },
  { id: 'OK-3003', tins: 4 }
]
export const mostTins = (highest) => highest(orders(), (order) => order.tins)
export const tie = (highest) =>
  highest(['Oolong', 'Keemun', 'Assam', 'Sencha'], (blend) => blend.length)
export const belowZero = (highest) => shown(highest([-12, -3, -7], (degrees) => degrees))
export const noItems = (highest) => shown(highest([], () => 1))
export const order = (highest) => {
  const list = orders()
  highest(list, (order) => order.tins)
  return list.map((order) => order.id)
}
