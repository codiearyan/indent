import { receiptLine } from '../src/order-sheet.ts'

// @ts-expect-error: a receipt needs a zone
receiptLine('Smoky Lapsang', 250)
// @ts-expect-error: the blend comes first and the grams second
receiptLine(250, 'Smoky Lapsang', 'national')
// @ts-expect-error: a receipt line is text, so it is not a number
const asNumber: number = receiptLine('Smoky Lapsang', 250, 'national')
