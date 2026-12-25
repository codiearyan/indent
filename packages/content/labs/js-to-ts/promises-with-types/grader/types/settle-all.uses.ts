import { settleAll, type Settled } from '../src/later.ts'

type Photo = { object: string; sharp: boolean }
declare const photos: Promise<Photo>[]

// A list of promises gives a promise of a list
const all: Settled<Photo>[] = await settleAll(photos)
for (const one of all) {
  if (one.state === 'done') {
    // A done result has the value
    const object: string = one.value.object
  } else {
    // A failed result has a reason, which is text
    const why: string = one.reason.toUpperCase()
  }
}
// A done result of a number can be written by hand
const seats: Settled<number> = { state: 'done', value: 0 }
// A failed result needs no value
const none: Settled<number> = { state: 'failed', reason: 'No power' }
