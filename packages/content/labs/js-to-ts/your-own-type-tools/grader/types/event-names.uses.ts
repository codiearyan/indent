import type { Handlers, OnName } from '../src/tools.ts'
import type { Same } from './same.ts'

type LotEvents = { parking: number; lostThing: { what: string; where?: string }; shuttle: string }
type WantHandlers = {
  onParking: (data: number) => void
  onLostThing: (data: { what: string; where?: string }) => void
  onShuttle: (data: string) => void
}
type WantBoth = 'onParking' | 'onShuttle'

type WantParking = 'onParking'

// The name of one event
const parking: Same<OnName<'parking'>, WantParking> = true

// The names of two events at once
const both: Same<OnName<'parking' | 'shuttle'>, WantBoth> = true

// One function per event, each for its own data
const lot: Same<Handlers<LotEvents>, WantHandlers> = true
