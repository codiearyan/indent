import { shelfTins } from '../src/order-form.ts'

// @ts-expect-error: the tins on the shelf are a number, so they are not text
const wrong: string = shelfTins
