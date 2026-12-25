import { stockBySize } from '../src/catalogue.ts'

// @ts-expect-error: there is no stock for a size the shop does not sell
stockBySize([])[300]
// @ts-expect-error: the stock of a size is a number, not text
const asText: string = stockBySize([])[50]
// @ts-expect-error: a list of numbers is not a list of tins
stockBySize([50, 125])
