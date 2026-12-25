import { toDateText } from '../src/habits.ts'

// @ts-expect-error: true is not a date
toDateText(true)
// @ts-expect-error: a list of dates is refused
toDateText(['2026-11-05'])
// @ts-expect-error: nothing at all is refused
toDateText(undefined)
// @ts-expect-error: the day is text, so it is not a number
const asNumber: number = toDateText(0)
