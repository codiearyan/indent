import { receiptLine } from '../src/order-sheet.ts'

// A blend, the grams and a zone give a line of text
const line: string = receiptLine('Smoky Lapsang', 250, 'national')
