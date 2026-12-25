import { createEmitter, waitFor } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string }
const lot = createEmitter<LotEvents>()

// @ts-expect-error: waiting for a name that is not an event
waitFor(lot, 'parkign')
// @ts-expect-error: the promise of one event taken for the data of another
const wrong: Promise<string> = waitFor(lot, 'parking')
// @ts-expect-error: a test that takes the data of another event
waitFor(lot, 'parking', (thing: string) => thing === 'a mitten')
