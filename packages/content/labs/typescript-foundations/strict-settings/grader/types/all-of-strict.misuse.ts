import { countLine } from '../src/stock.ts'

// @ts-expect-error: the scanner sends text, not an object
countLine({ blend: 'Golden Yunnan', tins: 4 })
// @ts-expect-error: a line is text, not a number
const tins: number = countLine('{}')
