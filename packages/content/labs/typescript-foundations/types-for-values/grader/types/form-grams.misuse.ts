import { orderGrams } from '../src/order-form.ts'

// @ts-expect-error: the grams in the order are a number, so they are not text
const wrong: string = orderGrams
