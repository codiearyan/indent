import { createEmitter, type Emitter } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string; shuttle: { from: string; riders: number } }

// createEmitter is told its events and makes an Emitter of them
const lot: Emitter<LotEvents> = createEmitter<LotEvents>()
// A listener knows the data of its event without any type written
const off: () => void = lot.on('shuttle', (shuttle) => shuttle.from.toUpperCase())
lot.on('parking', (free) => free.toFixed(0))
off()
// emit takes the data of its event and gives back how many heard
const heard: number = lot.emit('shuttle', { from: 'Lower gate', riders: 9 })
const none: number = lot.emit('lost', 'a mitten')
