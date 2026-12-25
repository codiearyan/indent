import { createEmitter, once } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string }
const lot = createEmitter<LotEvents>()

// @ts-expect-error: a name that is not an event
once(lot, 'parkign', () => {})
// @ts-expect-error: a listener that takes the data of another event
once(lot, 'parking', (thing: string) => thing.trim())
// @ts-expect-error: a call without a listener
once(lot, 'parking')
