import { formatMinutes } from '../src/text.ts'

// @ts-expect-error: minutes written as text are refused
formatMinutes('200')
// @ts-expect-error: a call must give the minutes
formatMinutes()
// @ts-expect-error: the answer is text, so it is not a number
const asNumber: number = formatMinutes(200)
