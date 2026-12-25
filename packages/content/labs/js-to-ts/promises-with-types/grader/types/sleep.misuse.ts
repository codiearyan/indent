import { sleep } from '../src/later.ts'

// @ts-expect-error: a wait needs to know how long
sleep()
// @ts-expect-error: milliseconds written as text are refused
sleep('20')
// @ts-expect-error: a wait brings nothing, so there is no number in it
const count: number = await sleep(20)
