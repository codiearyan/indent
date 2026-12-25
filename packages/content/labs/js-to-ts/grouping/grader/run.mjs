// Each export takes the learner's function and uses it the way Check's own code would.
const bookings = [
  { id: 'B-31', name: 'Tamsin Oke', night: 'friday', seats: 2 },
  { id: 'B-32', name: 'Bram Holt', night: 'sunday', seats: 4 },
  { id: 'B-33', name: 'Tamsin Oke', night: 'friday', seats: 1 }
]

export const wordLengths = (partition) =>
  partition(['Vega', 'Betelgeuse', 'Mira', 'Aldebaran'], (name) => name.length > 5)
export const allPass = (partition) => partition([3, 8], (seats) => seats > 0)
export const emptySplit = (partition) => partition([], () => true)

export const oneEach = (uniqueBy) => uniqueBy(bookings, (booking) => booking.name)
export const numberAndText = (uniqueBy) => uniqueBy([4, '4', 9, 4, '9', '4'], (table) => table)
export const falseKeys = (uniqueBy) => uniqueBy([0, 1, 2, 3], (n) => n % 2 === 0)
export const objectWords = (uniqueBy) =>
  uniqueBy(['toString', 'Vega', 'constructor', 'Vega'], (name) => name)

export const byId = (keyBy) => mapEntries(keyBy(bookings, (booking) => booking.id))
export const lastOneStays = (keyBy) => {
  const byName = keyBy(bookings, (booking) => booking.name)
  return byName instanceof Map ? byName.get('Tamsin Oke')?.id : 'not a Map'
}
export const numberKeys = (keyBy) => mapEntries(keyBy(['Mira', 'Deneb'], (name) => name.length))
const mapEntries = (map) => (map instanceof Map ? [...map] : 'not a Map')

// NaN and a Map do not survive the trip back to Check as JSON.
const shown = (result) =>
  result instanceof Map
    ? 'a Map'
    : JSON.parse(JSON.stringify(result ?? null, (_, v) => (Number.isNaN(v) ? 'NaN' : v)))

export const nights = (countBy) => shown(countBy(bookings, (booking) => booking.night))
export const noBookings = (countBy) => shown(countBy([], () => 'friday'))
export const firstLetters = (countBy) =>
  shown(countBy(['Vega', 'Mira', 'Mizar', 'Merak'], (name) => name[0]))

export const groupedNames = (groupBy) =>
  shown(groupBy(['Vega', 'Mira', 'Deneb', 'Mizar'], (name) => name[0]))
export const groupedBookings = (groupBy) =>
  shown(groupBy(bookings, (booking) => booking.night))
