import { compact, isPresent } from '../src/arrays.ts'

declare const reading: number | null | undefined
declare const notes: (string | null | undefined)[]

// After isPresent says yes, the reading is a number
if (isPresent(reading)) reading.toFixed(1)
// The built-in filter believes isPresent too
const kept: string[] = notes.filter(isPresent)
// What compact gives back is a list of text with no gaps
const texts: string[] = compact(notes)
// It works on numbers with gaps just as well
const percents: number[] = compact([65, null, 0, undefined])
