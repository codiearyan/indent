import { isClearEnough } from '../src/text.ts'

// @ts-expect-error: a call must give the wind too
isClearEnough(10)
// @ts-expect-error: cloud written as text is refused
isClearEnough('10', 5)
// @ts-expect-error: the answer is yes or no, so it is not text
const reason: string = isClearEnough(75, 20)
