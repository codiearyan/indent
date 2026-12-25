import { weightRange } from '../src/picking.ts'

// Both halves of the pair are numbers
const [lightest, heaviest] = weightRange([500, 75])
const between: number = heaviest - lightest
// An empty list gives a pair too
const none: [number, number] = weightRange([])
