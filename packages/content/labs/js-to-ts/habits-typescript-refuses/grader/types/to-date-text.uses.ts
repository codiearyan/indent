import { toDateText } from '../src/habits.ts'

// Text gives text
const fromText: string = toDateText('2026-11-05T21:15')
// A number of milliseconds gives text
const fromNumber: string = toDateText(1793912400000)
// A Date gives text
const fromDate: string = toDateText(new Date())
// A value that may be any of the three gives text
declare const when: string | number | Date
const fromAny: string = toDateText(when)
