import { stockBySize, type Tin } from '../src/catalogue.ts'

const tins: Tin[] = []

// Every size is there to read, and its stock is a number
const small: number = stockBySize(tins)[50]
const large: number = stockBySize(tins)[250]
// The whole result has a number for each of the three sizes
const all: { 50: number; 125: number; 250: number } = stockBySize(tins)
