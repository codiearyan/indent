import { nextToCount } from '../src/stock.ts'

// @ts-expect-error: one blend is not a list of blends
nextToCount('Golden Yunnan', 'Golden Yunnan')
// @ts-expect-error: the last blend is a name, not its place in the list
nextToCount(['Golden Yunnan'], 0)
