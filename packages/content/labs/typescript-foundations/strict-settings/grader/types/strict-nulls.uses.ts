import { reorderNote, type Shelf } from '../src/stock.ts'

const shelves: Shelf[] = [{ blend: 'Golden Yunnan', tins: 4, reorderAt: 6 }]

// A list of shelves and a blend give a note, or undefined
const note: string | undefined = reorderNote(shelves, 'Golden Yunnan')
