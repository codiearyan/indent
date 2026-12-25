import { heavyTins } from '../src/picking.ts'

// A list of weights and a limit give a list of weights
const heavy: number[] = heavyTins([500, 75], 100)
// A weight taken from that list is a number
const first: number = heavyTins([500, 75], 100)[0]
// An empty list is still a list
const none: number[] = heavyTins([], 100)
