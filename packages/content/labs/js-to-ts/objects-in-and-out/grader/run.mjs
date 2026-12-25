// Each export takes the learner's function and uses it the way Check's own code would.
const booking = () => ({ id: 'B-31', name: 'Rufus Hale', seats: 3, night: '2027-04-02' })

export const givesNew = (addSeats) => addSeats(booking(), 2)
export const keepsOld = (addSeats) => {
  const old = booking()
  addSeats(old, 2)
  return old
}
