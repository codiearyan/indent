import { findItem } from '../src/arrays.ts'

const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 }
]

// A telescope may come back, with everything it has
const wide = findItem(telescopes, (telescope) => telescope.apertureMm > 100)
if (wide !== undefined) wide.name.toUpperCase()
// A number or undefined comes back, never null
const clear: number | undefined = findItem([40, 15], (percent) => percent < 20)
// A text or undefined comes back, never null
const long: string | undefined = findItem(['Vega', 'Mira'], (name) => name.length > 4)
