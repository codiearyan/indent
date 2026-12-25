import { reduceList } from '../src/arrays.ts'

const telescopes = [
  { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
  { id: 'T-2', name: 'Little Owl', apertureMm: 90 }
]

// @ts-expect-error: the result is a number like start, so it is not text
const asText: string = reduceList([5, 20], (sum, seats) => sum + seats, 0)
// @ts-expect-error: combine starts from a number, and start is text
reduceList([5, 20], (sum: number, seats: number): number => sum + seats, 'none')
// @ts-expect-error: a call without a start is refused
reduceList([5, 20], (sum: number, seats: number) => sum + seats)
// @ts-expect-error: combine reads something a telescope does not have
reduceList(telescopes, (sum, telescope) => sum + telescope.seats, 0)
