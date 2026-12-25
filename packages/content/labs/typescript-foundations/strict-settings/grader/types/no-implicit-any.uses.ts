import { tinsToOrder, type Shelf } from '../src/stock.ts'

const yunnan: Shelf = { blend: 'Golden Yunnan', tins: 4, reorderAt: 6 }

// A shelf and a target give a number of tins
const tins: number = tinsToOrder(yunnan, 10)
