import type { Unwrap } from '../src/tools.ts'

// @ts-expect-error: a promise where the value inside it belongs
const stillWaiting: Unwrap<Promise<number>> = Promise.resolve(12)
// @ts-expect-error: a value of another type than the one inside the promise
const wrongType: Unwrap<Promise<number>> = 'twelve'
