import { reorderNote, type Shelf } from '../src/stock.ts'

const shelves: Shelf[] = [{ blend: 'Golden Yunnan', tins: 4, reorderAt: 6 }]

// @ts-expect-error: there may be no note, so it is not always text
const note: string = reorderNote(shelves, 'Golden Yunnan')
// @ts-expect-error: undefined is not a blend
reorderNote(shelves, undefined)
// @ts-expect-error: a list with a missing shelf in it is not a list of shelves
reorderNote([undefined], 'Golden Yunnan')
