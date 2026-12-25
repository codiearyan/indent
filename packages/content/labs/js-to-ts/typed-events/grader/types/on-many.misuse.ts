import { createEmitter, onMany } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string }
const lot = createEmitter<LotEvents>()

// @ts-expect-error: a listener under a name that is not an event
onMany(lot, { parkign: () => {} })
// @ts-expect-error: a listener that takes the data of another event
onMany(lot, { parking: (thing: string) => thing.trim() })
// @ts-expect-error: a list where one listener belongs
onMany(lot, { parking: [(free: number) => free.toFixed(0)] })
