import { weightRange } from '../src/picking.ts'

// @ts-expect-error: weights written as text
weightRange(['500', '75'])
// @ts-expect-error: the answer is a pair, so there is no third weight
const third = weightRange([500, 75])[2]
// @ts-expect-error: the answer is a pair, so it is not one number
const asNumber: number = weightRange([500, 75])
