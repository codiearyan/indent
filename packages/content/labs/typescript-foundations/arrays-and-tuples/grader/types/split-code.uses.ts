import { splitCode } from '../src/picking.ts'

// The first half is text
const blend: string = splitCode('SL-50')[0]
// The second half is a number, ready for arithmetic
const [, grams] = splitCode('SL-50')
const threeTins: number = grams * 3
