import { withTimeout } from '../src/later.ts'

declare const seats: Promise<number>

// @ts-expect-error: the limit is a number of milliseconds, not text
withTimeout(seats, '50')
// @ts-expect-error: a call must say what the limit is
withTimeout(seats)
// @ts-expect-error: a promise of a number brings a number, so it is not text
const asText: string = await withTimeout(seats, 50)
// @ts-expect-error: work that is a promise, not the number of milliseconds, comes first
withTimeout(50, seats)
