import { tinsOfSize, type Size } from '../src/catalogue.ts'

// Tin comes in 500 g now, so 500 is a Size
const big: Size = 500
// tinsOfSize takes the new size too
tinsOfSize([], 500)
