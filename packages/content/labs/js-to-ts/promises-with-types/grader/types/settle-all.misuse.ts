import { settleAll, type Settled } from '../src/later.ts'

declare const counts: Promise<number>[]
const [first] = await settleAll(counts)

// @ts-expect-error: the value may not be there, so ask for the state first
first.value
// @ts-expect-error: the reason may not be there, so ask for the state first
first.reason
// @ts-expect-error: a done result has to have a value
const empty: Settled<number> = { state: 'done' }
// @ts-expect-error: a done result has no reason
const both: Settled<number> = { state: 'done', value: 1, reason: 'Fog' }
// @ts-expect-error: the state is done or failed, and nothing else
const other: Settled<number> = { state: 'waiting', reason: 'Fog' }
// @ts-expect-error: a Settled of a number does not hold text
const text: Settled<number> = { state: 'done', value: '12' }
