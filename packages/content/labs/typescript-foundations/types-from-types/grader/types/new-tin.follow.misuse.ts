import type { NewTin } from '../src/catalogue.ts'

// @ts-expect-error: Tin has an origin now, so a NewTin without one is not finished
const short: NewTin = { blend: 'Golden Yunnan', size: 250, pence: 1080, stock: 11 }
