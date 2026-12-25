import { filterList } from '../src/arrays.ts'

const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 }
]

// @ts-expect-error: a list of numbers comes out, so it is not a list of text
const asText: string[] = filterList([12, 45], (minutes) => minutes > 20)
// @ts-expect-error: keep reads something a telescope does not have
filterList(telescopes, (telescope) => telescope.seats > 4)
// @ts-expect-error: keep takes a number, but the list holds text
filterList(['Vega', 'Mira'], (minutes: number) => minutes > 20)
// @ts-expect-error: one name is not a list
filterList('Vega', () => true)
