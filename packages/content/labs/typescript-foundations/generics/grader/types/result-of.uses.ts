import { parseTins, type Result } from '../src/lists.ts'

const tins = parseTins('5')
if (tins.ok) {
  // Once ok is true, the value is a number
  const value: number = tins.value
} else {
  // Once ok is false, there is a reason
  const reason: string = tins.reason
}
// The blank of Result takes any type
const blend: Result<string> = { ok: true, value: 'Frost Sencha' }
const gift: Result<boolean> = { ok: true, value: false }
const bad: Result<string> = { ok: false, reason: 'No blend given' }
