import { updateTin, type Tin } from '../src/catalogue.ts'

const keemun: Tin = { id: 'T-7', blend: 'Morning Keemun', size: 250, pence: 990, stock: 3 }

// @ts-expect-error: a stock written as text is refused
updateTin(keemun, { stock: '7' })
// @ts-expect-error: a tin has no colour to change
updateTin(keemun, { colour: 'green' })
// @ts-expect-error: a tin cannot change to a size the shop does not sell
updateTin(keemun, { size: 300 })
// @ts-expect-error: updateTin needs a whole tin to start from
updateTin({ stock: 3 }, { stock: 7 })
