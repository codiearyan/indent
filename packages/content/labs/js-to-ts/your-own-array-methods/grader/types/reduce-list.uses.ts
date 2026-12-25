import { reduceList } from '../src/arrays.ts'

const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 }
]

// Numbers come down to a number
const total: number = reduceList([5, 20], (sum, seats) => sum + seats, 0)
// Telescopes come down to a text
const names: string = reduceList(telescopes, (text, telescope) => text + telescope.name, '')
// Telescopes come down to an object
const none: Record<string, number> = {}
const sizes: Record<string, number> = reduceList(
  telescopes,
  (all, telescope) => ({ ...all, [telescope.name]: telescope.apertureMm }),
  none
)
