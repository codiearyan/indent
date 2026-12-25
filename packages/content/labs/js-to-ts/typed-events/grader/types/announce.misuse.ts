import { announce, type Listeners } from '../src/emitter.ts'

type LotEvents = { parking: number; lost: string }
declare const lot: Listeners<LotEvents>

// @ts-expect-error: a listener under a name that is not an event
const wrongName: Listeners<LotEvents> = { parkign: [] }
// @ts-expect-error: a listener that takes the data of another event
const wrongData: Listeners<LotEvents> = { parking: [(thing: string) => thing.trim()] }
// @ts-expect-error: one listener where a list of them belongs
const noList: Listeners<LotEvents> = { parking: (free: number) => free.toFixed(0) }
// @ts-expect-error: announcing a name that is not an event
announce(lot, 'parkign', 14)
// @ts-expect-error: announcing an event with the data of another one
announce(lot, 'parking', 'a mitten')
