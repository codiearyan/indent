import type { ResultOf } from '../src/tools.ts'
import type { Same } from './same.ts'

declare function countStars(): number
declare function openDome(minutes: number, slowly: boolean): { open: boolean; reason?: string }
declare function readLog(night: string): Promise<string[]>
type WantDome = { open: boolean; reason?: string }

// A function without parameters
const stars: Same<ResultOf<typeof countStars>, number> = true

// A function with two parameters of different types
const dome: Same<ResultOf<typeof openDome>, WantDome> = true

// A function that gives back a promise
const log: Same<ResultOf<typeof readLog>, Promise<string[]>> = true

// Something that is not a function
const text: Same<ResultOf<string>, never> = true
