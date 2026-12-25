import { parcelGrams } from '../src/picking.ts'

// @ts-expect-error: weights written as text
parcelGrams(['500', '75'])
// @ts-expect-error: one weight on its own is not a list
parcelGrams(500)
// @ts-expect-error: the weight of a parcel is a number, so it is not text
const asText: string = parcelGrams([500, 75])
