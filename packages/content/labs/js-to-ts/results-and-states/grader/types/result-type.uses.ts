import { fail, ok, type Result } from '../src/results.ts'

// ok gives a good result of the kind of value it was given
const seats: Result<number> = ok(4)
const name: Result<string> = ok('Ada Fenn')
const night: Result<{ stars: number }> = ok({ stars: 900 })
// fail fits a Result of anything, because it has no value
const none: Result<number> = fail('sold out')
const dark: Result<{ stars: number }> = fail('clouds')
// A result can be read once ok has been asked for
const line = (result: Result<number>): string =>
  result.ok ? result.value.toFixed(0) : result.reason.toUpperCase()
