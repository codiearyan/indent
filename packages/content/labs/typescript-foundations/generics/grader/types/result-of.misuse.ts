import { parseTins, type Result } from '../src/lists.ts'

// @ts-expect-error: the value may only be read once ok says it is there
const unchecked = parseTins('5').value
// @ts-expect-error: the value of a Result<number> is a number, not text
const textValue: Result<number> = { ok: true, value: '5' }
// @ts-expect-error: a good result has a value
const noValue: Result<number> = { ok: true }
// @ts-expect-error: a bad result has a reason
const noReason: Result<number> = { ok: false }
// @ts-expect-error: a bad result has no value
const both: Result<number> = { ok: false, value: 5 }
// @ts-expect-error: parseTins reads text, not a number
parseTins(5)
