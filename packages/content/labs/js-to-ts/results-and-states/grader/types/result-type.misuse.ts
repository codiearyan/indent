import { fail, ok, type Result } from '../src/results.ts'

declare const seats: Result<number>

// @ts-expect-error: the value may not be there, so ask for ok first
seats.value
// @ts-expect-error: the reason may not be there, so ask for ok first
seats.reason
// @ts-expect-error: a good result has to have a value
const empty: Result<number> = { ok: true }
// @ts-expect-error: a bad result has a reason, not a value
const wrong: Result<number> = { ok: false, value: 4 }
// @ts-expect-error: a result does not have a value and a reason at once
const both: Result<number> = { ok: true, value: 4, reason: 'clouds' }
// @ts-expect-error: a result of a number is not a result of text
const text: Result<string> = ok(4)
// @ts-expect-error: a reason is text, not a number
fail(404)
