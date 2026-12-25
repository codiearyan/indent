import type { NewTin, ShelfLabel } from '../src/catalogue.ts'

// Tin has an origin and a 500 g size now, so a NewTin has both
const yunnan: NewTin = { blend: 'Golden Yunnan', size: 500, pence: 1080, stock: 11, origin: 'Yunnan' }
// A ShelfLabel has the new size, and still only two properties
const label: ShelfLabel = { blend: 'Golden Yunnan', size: 500 }
