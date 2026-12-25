import { clamp } from '../src/text.ts'

// @ts-expect-error: a value written as text is refused
clamp('33', 15, 70)
// @ts-expect-error: an end written as text is refused
clamp(33, 15, '70')
// @ts-expect-error: a call must give both ends
clamp(33, 15)
// @ts-expect-error: the answer is a number, so it is not text
const asText: string = clamp(33, 15, 70)
