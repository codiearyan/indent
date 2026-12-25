import type { Unwrap } from '../src/tools.ts'
import type { Same } from './same.ts'

type Reading = { seeing: number; note?: string }

// A promise of one reading
const one: Same<Unwrap<Promise<Reading>>, Reading> = true

// A promise of a promise
const two: Same<Unwrap<Promise<Promise<boolean>>>, boolean> = true

// A promise, four deep
const four: Same<Unwrap<Promise<Promise<Promise<Promise<string>>>>>, string> = true

// Something that was never a promise
const plain: Same<Unwrap<Reading>, Reading> = true

// A list of promises is a list, not a promise
const list: Same<Unwrap<Promise<number>[]>, Promise<number>[]> = true
