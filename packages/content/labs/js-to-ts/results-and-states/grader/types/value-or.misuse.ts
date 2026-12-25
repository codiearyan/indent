import { valueOr, type Result } from '../src/results.ts'

declare const seats: Result<number>

// @ts-expect-error: the fallback of a number is not text
valueOr(seats, 'none')
// @ts-expect-error: a number by itself is not a result
valueOr(4, 0)
// @ts-expect-error: a result of a number does not give text
const text: string = valueOr(seats, 0)
// @ts-expect-error: without a fallback there may be nothing to give back
valueOr(seats)
