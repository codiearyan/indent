import { createEmitter, onMany } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string; shuttle: { from: string; riders: number } }
const lot = createEmitter<LotEvents>()

// Listeners for two of the three events, each knowing its own data
const off: () => void = onMany(lot, {
  parking: (free) => free.toFixed(0),
  shuttle: (shuttle) => shuttle.from.toUpperCase()
})
off()
// No listeners at all
onMany(lot, {})
