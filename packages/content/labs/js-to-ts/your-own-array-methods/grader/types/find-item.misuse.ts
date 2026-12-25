import { findItem } from '../src/arrays.ts'

const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 }
]

// @ts-expect-error: there may be no such telescope, so its name cannot be read without a check
findItem(telescopes, (telescope) => telescope.apertureMm > 100).name
// @ts-expect-error: a number comes back, so it is not text
const asText: string | undefined = findItem([40, 15], (percent) => percent < 20)
// @ts-expect-error: the test reads something a telescope does not have
findItem(telescopes, (telescope) => telescope.seats > 4)
