import { tinsToOrder, type Shelf } from '../src/stock.ts'

const yunnan: Shelf = { blend: 'Golden Yunnan', tins: 4, reorderAt: 6 }

// @ts-expect-error: a target written as text is refused
tinsToOrder(yunnan, '10')
// @ts-expect-error: the name of a blend is not a shelf
tinsToOrder('Golden Yunnan', 10)
// @ts-expect-error: tinsToOrder gives a number, not text
const asText: string = tinsToOrder(yunnan, 10)
