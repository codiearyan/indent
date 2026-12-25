import { createEmitter, waitFor } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string; shuttle: { from: string; riders: number } }
const lot = createEmitter<LotEvents>()

// Without a test, the promise brings the data of that event
const shuttle: Promise<{ from: string; riders: number }> = waitFor(lot, 'shuttle')
const lost: Promise<string> = waitFor(lot, 'lost')
// The test is given the data of that event without any type written
const space: Promise<number> = waitFor(lot, 'parking', (free) => free > 10)
