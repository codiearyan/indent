import { packLine } from '../src/order-sheet.ts'

// @ts-expect-error: the line for the packing table is text, so it is not a number
const asNumber: number = packLine
