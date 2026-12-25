import { lineLabel, type Line } from '../src/orders.ts'

// A Line has a blend, tins and the grams in each tin, and lineLabel takes one
const line: Line = { blend: 'Frost Sencha', tins: 4, gramsPerTin: 50 }
const label: string = lineLabel(line)
