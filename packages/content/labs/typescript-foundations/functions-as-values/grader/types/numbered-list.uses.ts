import { numbered } from '../src/offers.ts'

// A style may use the line alone
const plain: string[] = numbered(['Frost Sencha'], (line) => line.toUpperCase())
// A style may do sums with the place, because it always gets one
const next: string[] = numbered(['Frost Sencha'], (line, place) => `${line}, then ${place + 1}`)
