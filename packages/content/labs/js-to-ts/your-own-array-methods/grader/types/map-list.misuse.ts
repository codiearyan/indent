import { mapList } from '../src/arrays.ts'

const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 }
]

// @ts-expect-error: a list of names comes out, so it is not a list of numbers
const asNumbers: number[] = mapList(telescopes, (telescope) => telescope.name)
// @ts-expect-error: the position is a number, so it has no toUpperCase
mapList(['Vega', 'Mira'], (name, at) => at.toUpperCase())
// @ts-expect-error: change reads something a telescope does not have
mapList(telescopes, (telescope) => telescope.seats)
// @ts-expect-error: change is a function, not the name of a property
mapList(telescopes, 'name')
