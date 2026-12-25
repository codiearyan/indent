import { createEmitter } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string }
const lot = createEmitter<LotEvents>()

// @ts-expect-error: listening to a name that is not an event
lot.on('parkign', () => {})
// @ts-expect-error: a listener that takes the data of another event
lot.on('parking', (thing: string) => thing.trim())
// @ts-expect-error: announcing a name that is not an event
lot.emit('parkign', 14)
// @ts-expect-error: announcing an event with the data of another one
lot.emit('parking', 'a mitten')
// @ts-expect-error: announcing an event without its data
lot.emit('parking')
