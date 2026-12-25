import { addTin, shelfLabel, type NewTin, type ShelfLabel } from '../src/catalogue.ts'

// @ts-expect-error: a NewTin has no id yet
const early: NewTin = { id: 'T-7', blend: 'Golden Yunnan', size: 250, pence: 1080, stock: 11 }
// @ts-expect-error: a NewTin without its stock is not finished
const short: NewTin = { blend: 'Golden Yunnan', size: 250, pence: 1080 }
// @ts-expect-error: addTin refuses a size the shop does not sell
addTin([], { blend: 'Golden Yunnan', size: 300, pence: 1080, stock: 11 })
// @ts-expect-error: a ShelfLabel has no price
const priced: ShelfLabel = { blend: 'Golden Yunnan', size: 250, pence: 1080 }
// @ts-expect-error: shelfLabel needs a size too
shelfLabel({ blend: 'Golden Yunnan' })
// @ts-expect-error: shelfLabel refuses a size the shop does not sell
shelfLabel({ blend: 'Golden Yunnan', size: 300 })
