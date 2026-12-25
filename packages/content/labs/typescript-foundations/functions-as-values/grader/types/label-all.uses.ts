import { labelAll } from '../src/offers.ts'

// A style may leave its parameter without a type
const short: string[] = labelAll(['Smoky Lapsang'], (blend) => blend.slice(0, 5))
// A style may be a function that types its own parameter
const sample: string[] = labelAll(['Smoky Lapsang'], (blend: string) => `${blend}, sample`)
