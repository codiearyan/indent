import { tinsOfSize, type Size } from '../src/catalogue.ts'

// @ts-expect-error: the shop does not sell 300 g tins, so 300 is not a Size
const big: Size = 300
// @ts-expect-error: a call with a size the shop does not sell is refused
tinsOfSize([], 300)
// @ts-expect-error: a size written as text is refused
tinsOfSize([], '250')
// @ts-expect-error: the result is a list of tins, not one tin
tinsOfSize([], 50).blend
