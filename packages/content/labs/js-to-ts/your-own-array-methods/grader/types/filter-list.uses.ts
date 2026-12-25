import { filterList } from '../src/arrays.ts'

const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 }
]

// Telescopes go in and telescopes come out
const wide = filterList(telescopes, (telescope) => telescope.apertureMm > 100)
const names: string[] = [...wide].map((telescope) => telescope.name)
// Text goes in and text comes out
const short: string[] = filterList(['Vega', 'Mira'], (name) => name.length < 5)
// Numbers go in and numbers come out
const long: number[] = filterList([12, 45], (minutes) => minutes > 20)
