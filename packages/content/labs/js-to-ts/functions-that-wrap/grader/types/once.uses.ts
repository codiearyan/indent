import { once } from '../src/wrap.ts'

// A function of two arguments can be wrapped
const ring = once((gate: string, times: number) => `${gate} x${times}`)
// The arguments of the function are still its arguments, and its answer is still text
const rung: string = ring('North', 2)
// A function without arguments works too
const seats: number = once(() => 40)()
// And so does one that gives nothing back
const close: (gate: string) => void = once((gate: string) => console.log(gate))
