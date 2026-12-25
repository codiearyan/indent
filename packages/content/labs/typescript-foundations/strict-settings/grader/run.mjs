// Each export takes the learner's function and uses it the way Check's own code would.
// JSON cannot carry undefined to the check, so no note comes back as true.
const note = (tins, reorderAt) => (reorderNote) => {
  const found = reorderNote([{ blend: 'Golden Yunnan', tins, reorderAt }], 'Golden Yunnan')
  return found === undefined || found
}

export const full = note(9, 6)
export const onTheEdge = note(6, 6)
