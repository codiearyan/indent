import { blend, caffeineFree, grams, pence } from '../src/order-form.ts'

// @ts-expect-error: the blend is text, so it is not a number
const blendNumber: number = blend
// @ts-expect-error: the grams are a number, so they are not text
const gramsText: string = grams
// @ts-expect-error: the pence are a number, so they are not text
const penceText: string = pence
// @ts-expect-error: caffeine free is true or false, so it is not text
const freeText: string = caffeineFree
