import { freeShipping } from '../src/order-form.ts'

// @ts-expect-error: free shipping is true or false, so it is not text
const wrong: string = freeShipping
