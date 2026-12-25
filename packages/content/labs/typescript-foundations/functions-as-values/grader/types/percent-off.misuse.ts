import { percentOff } from '../src/offers.ts'

// @ts-expect-error: a percent written as text is refused
percentOff('15')
// @ts-expect-error: percentOff gets the percent alone, and the price goes to the rule
percentOff(15, 2000)
// @ts-expect-error: what percentOff gives back is a function, so it is not a price
const price: number = percentOff(15)
// @ts-expect-error: the rule wants a price as a number, not text
percentOff(15)('2000')
// @ts-expect-error: the rule gives back a number, so it is not text
const asText: string = percentOff(15)(2000)
