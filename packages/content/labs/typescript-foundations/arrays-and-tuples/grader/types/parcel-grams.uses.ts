import { parcelGrams } from '../src/picking.ts'

// A list of weights gives one weight
const parcel: number = parcelGrams([500, 75])
// An empty list gives a weight too
const empty: number = parcelGrams([])
// A list made somewhere else is fine
const shelf: number[] = [250, 250]
const shelfGrams: number = parcelGrams(shelf)
