import { cell, type Tin, type TinField } from '../src/catalogue.ts'

const keemun: Tin = { id: 'T-7', blend: 'Morning Keemun', size: 250, pence: 990, stock: 3 }
const typed: string = 'blend'

// @ts-expect-error: a tin has no property called colour
cell(keemun, 'colour')
// @ts-expect-error: a tin has no property called price, so it is not a TinField
const price: TinField = 'price'
// @ts-expect-error: text that could be anything is not a TinField
const any: TinField = typed
// @ts-expect-error: a cell is always text, so it is not a number
const count: number = cell(keemun, 'stock')
