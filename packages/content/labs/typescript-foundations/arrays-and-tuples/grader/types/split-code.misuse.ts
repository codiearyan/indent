import { splitCode } from '../src/picking.ts'

// @ts-expect-error: a code is text, not a number
splitCode(250)
// @ts-expect-error: the first half is text, so it is not a number
const blendAsNumber: number = splitCode('SL-50')[0]
// @ts-expect-error: the second half is a number, so it is not text
const gramsAsText: string = splitCode('SL-50')[1]
// @ts-expect-error: a code has two halves, so there is no third
const third = splitCode('SL-50')[2]
