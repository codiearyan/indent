import { firstOf } from '../src/lists.ts'

// @ts-expect-error: the first of a list of text is not a number
const asNumber: number | undefined = firstOf(['Smoky Lapsang'])
// @ts-expect-error: an order has no name, so the first order has none either
const name = firstOf([{ id: 'OK-3001', tins: 2 }])?.name
// @ts-expect-error: a list may be empty, so the first may be undefined
const always: string = firstOf(['Smoky Lapsang'])
// @ts-expect-error: one text is not a list
firstOf('Smoky Lapsang')
