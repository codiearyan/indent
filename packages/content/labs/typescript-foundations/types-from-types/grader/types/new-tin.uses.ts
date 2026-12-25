import { addTin, shelfLabel, type NewTin, type ShelfLabel, type Tin } from '../src/catalogue.ts'

// A NewTin has everything a tin has but its id
const yunnan: NewTin = { blend: 'Golden Yunnan', size: 250, pence: 1080, stock: 11 }
// addTin gives back a list of whole tins
const tins: Tin[] = addTin([], yunnan)
// A ShelfLabel has a blend and a size
const label: ShelfLabel = { blend: 'Golden Yunnan', size: 250 }
// shelfLabel gives back text
const text: string = shelfLabel(label)
