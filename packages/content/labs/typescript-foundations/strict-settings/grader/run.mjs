// Each export takes the learner's function and uses it the way Check's own code would.
const note = (tins, reorderAt) => (reorderNote) => {
  const found = reorderNote([{ blend: 'Golden Yunnan', tins, reorderAt }], 'Golden Yunnan')
  return found === undefined ? 'undefined' : found
}

export const full = note(9, 6)
export const onTheEdge = note(6, 6)
