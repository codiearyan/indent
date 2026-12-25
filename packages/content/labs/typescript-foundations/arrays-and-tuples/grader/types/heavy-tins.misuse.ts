import { heavyTins } from '../src/picking.ts'

// @ts-expect-error: a call must give the limit
heavyTins([500, 75])
// @ts-expect-error: a limit written as text
heavyTins([500, 75], '100')
// @ts-expect-error: weights written as text
heavyTins(['500', '75'], 100)
// @ts-expect-error: the heavy tins are a list, so they are not one number
const asNumber: number = heavyTins([500, 75], 100)
