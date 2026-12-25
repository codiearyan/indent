// Each export takes the learner's function and uses it the way Check's own code would.
const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 },
  { id: 'T-3', name: 'The Drum', apertureMm: 300 }
]

export const wideOnes = (filterList) =>
  filterList(telescopes, (telescope) => telescope.apertureMm >= 200)
export const shortNames = (filterList) =>
  filterList(['Vega', 'Betelgeuse', 'Mira'], (name) => name.length < 5)
export const nonePass = (filterList) => filterList([12, 45, 30], (minutes) => minutes > 60)
export const listAfterFilter = (filterList) => {
  const minutes = [12, 45, 30]
  filterList(minutes, (each) => each > 20)
  return minutes
}

export const apertures = (mapList) => mapList(telescopes, (telescope) => telescope.apertureMm)
export const nextPositions = (mapList) => mapList(['Vega', 'Mira', 'Deneb'], (_, at) => at + 1)
export const noItems = (mapList) => mapList([], (name) => name)

export const firstOfTwo = (findItem) =>
  findItem(telescopes, (telescope) => telescope.apertureMm > 100)
export const furtherDown = (findItem) =>
  findItem(telescopes, (telescope) => telescope.name === 'The Drum')
export const firstZero = (findItem) => findItem([7, 0, 3], (minutes) => minutes < 5)
export const firstEmptyText = (findItem) =>
  findItem(['Nerys', '', 'Wystan'], (observer) => observer !== 'Nerys')
export const noneFound = (findItem) =>
  findItem(telescopes, (telescope) => telescope.name === 'Big Ear') === undefined

export const sumFromTen = (reduceList) => reduceList([5, 20, 7], (sum, seats) => sum + seats, 10)
export const joined = (reduceList) =>
  reduceList(telescopes, (text, telescope) => `${text}[${telescope.id}]`, '')
export const nothingToCombine = (reduceList) =>
  reduceList([], (text, name) => text + name, 'nobody')
export const startsNull = (reduceList) =>
  reduceList(['Vega', 'Mira'], (first, name) => (first === null ? name : first), null)

export const presentOnes = (isPresent) => [isPresent(0), isPresent(''), isPresent(false)]
export const missingOnes = (isPresent) => [isPresent(null), isPresent(undefined)]
export const mixedReadings = (compact) => compact([undefined, 65, null, 0, 30, null])
export const emptyNotes = (compact) => compact(['clear', '', null, 'mist'])
export const allMissing = (compact) => compact([null, undefined])
