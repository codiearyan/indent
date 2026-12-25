import { compact, isPresent } from '../src/arrays.ts'

declare const reading: number | null | undefined
declare const notes: (string | null | undefined)[]

// @ts-expect-error: a list of text comes out, so it is not a list of numbers
const asNumbers: number[] = compact(notes)
// @ts-expect-error: a reading that is present is a number, so it has no toUpperCase
if (isPresent(reading)) reading.toUpperCase()
// @ts-expect-error: one reading is not a list
compact(65)
