import { orderLines } from '../src/picking.ts'

// @ts-expect-error: a pair the wrong way round
orderLines([[4, 'Smoky Lapsang']])
// @ts-expect-error: tins written as text
orderLines([['Smoky Lapsang', '4']])
// @ts-expect-error: a blend without its tins
orderLines(['Smoky Lapsang'])
// @ts-expect-error: a line with three parts
orderLines([['Smoky Lapsang', 4, 50]])
// @ts-expect-error: the labels are a list, so they are not one text
const asText: string = orderLines([['Smoky Lapsang', 4]])
