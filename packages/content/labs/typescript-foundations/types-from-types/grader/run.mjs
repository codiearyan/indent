// Each export takes the learner's function and uses it the way Check's own code would.
const keemun = { id: 'T-1', blend: 'Morning Keemun', size: 250, pence: 990, stock: 8 }

export const keepsTin = (updateTin) => {
  const tin = { ...keemun }
  updateTin(tin, { stock: 1, pence: 500 })
  return tin.stock === 8 && tin.pence === 990
}

export const keepsList = (addTin) => {
  const tins = [{ ...keemun }]
  addTin(tins, { blend: 'Nilgiri Frost', size: 50, pence: 450, stock: 2 })
  return tins.length === 1
}
