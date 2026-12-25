import { lineGrams } from '../src/orders.ts'

// An order line gives its weight
const grams: number = lineGrams({ tins: 4, gramsPerTin: 250 })
// A line made somewhere else may hold more than the function needs
const line = { blend: 'Smoky Lapsang', tins: 2, gramsPerTin: 50 }
const fromLine: number = lineGrams(line)
