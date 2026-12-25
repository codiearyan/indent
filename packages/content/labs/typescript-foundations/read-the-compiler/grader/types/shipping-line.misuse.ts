import { shipping } from '../src/order-sheet.ts'

// @ts-expect-error: the shipping is a number, so it is not text
const asText: string = shipping
