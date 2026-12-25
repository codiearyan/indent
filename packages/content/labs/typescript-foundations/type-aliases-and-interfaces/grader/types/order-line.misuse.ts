import { lineLabel, type Line } from '../src/orders.ts'

// @ts-expect-error: a Line without the grams in each tin is refused
const short: Line = { blend: 'Frost Sencha', tins: 4 }
// @ts-expect-error: a Line without its blend is refused
const nameless: Line = { tins: 4, gramsPerTin: 50 }
// @ts-expect-error: tins written as text are refused
const wordy: Line = { blend: 'Frost Sencha', tins: 'four', gramsPerTin: 50 }
// @ts-expect-error: a blend is text, not a number
lineLabel({ blend: 50, tins: 4, gramsPerTin: 50 })
// @ts-expect-error: a label is text, so it is not a number
const asNumber: number = lineLabel({ blend: 'Frost Sencha', tins: 4, gramsPerTin: 50 })
