import { stockBySize } from '../src/catalogue.ts'

// Tin comes in 500 g now, so the result has a stock for it
const large: number = stockBySize([])[500]
