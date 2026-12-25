import type { ResultOf } from '../src/tools.ts'

// @ts-expect-error: text where the function gives back a number
const wrong: ResultOf<(night: string) => number> = 'twelve'
// @ts-expect-error: a value for something that is not a function
const notAFunction: ResultOf<{ seats: number }> = 12
