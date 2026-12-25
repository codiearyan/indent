import { createEmitter, once } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string; shuttle: { from: string; riders: number } }
const lot = createEmitter<LotEvents>()

// The listener knows the data of its event without any type written
const off: () => void = once(lot, 'shuttle', (shuttle) => shuttle.from.toUpperCase())
once(lot, 'parking', (free) => free.toFixed(0))
off()
