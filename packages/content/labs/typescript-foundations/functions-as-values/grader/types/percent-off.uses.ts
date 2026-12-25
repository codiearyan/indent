import { percentOff } from '../src/offers.ts'

// What percentOff gives back is a function from pence to pence
const rule: (pence: number) => number = percentOff(15)
// Calling that function gives a price
const price: number = percentOff(15)(2000)
