import { once } from '../src/wrap.ts'

const ring = once((gate: string, times: number) => `${gate} x${times}`)

// @ts-expect-error: the function takes a gate and a number of times, so one of them is not enough
ring('North')
// @ts-expect-error: a number of times written as text is refused
ring('North', '2')
// @ts-expect-error: the answer is text, so it is not a number
const asNumber: number = ring('North', 2)
// @ts-expect-error: only a function can be wrapped
once('North')
