import { retry } from '../src/later.ts'

declare function countSeats(): Promise<number>
declare function openDome(minutes: number): Promise<number>

// @ts-expect-error: a promise that is already running cannot be started again
retry(countSeats(), 3)
// @ts-expect-error: the number of tries is not text
retry(countSeats, '3')
// @ts-expect-error: work that brings a number does not bring text
const asText: string = await retry(countSeats, 3)
// @ts-expect-error: retry has no minutes to hand to the work it calls
retry(openDome, 3)
