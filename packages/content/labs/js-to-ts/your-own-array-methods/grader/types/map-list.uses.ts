import { mapList } from '../src/arrays.ts'

const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 }
]

// Telescopes go in and their names come out
const names: string[] = mapList(telescopes, (telescope) => telescope.name)
// Text goes in and numbers come out
const lengths: number[] = mapList(['Vega', 'Mira'], (name) => name.length)
// The position is a number
const positions: number[] = mapList(['Vega', 'Mira'], (name, at) => at * 10)
