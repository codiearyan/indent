import { priceText } from '../src/order-form.ts'

// @ts-expect-error: the price is text now, so it is not a number
const wrong: number = priceText
