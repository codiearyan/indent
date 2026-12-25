import type { Handlers } from '../src/tools.ts'

type LotEvents = { parking: number; shuttle: string }

// @ts-expect-error: a function under the plain name of an event
const plainName: Handlers<LotEvents> = { parking: () => {}, onShuttle: () => {} }
// @ts-expect-error: a function that takes the data of another event
const wrongData: Handlers<LotEvents> = { onParking: (from: string) => {}, onShuttle: () => {} }
// @ts-expect-error: an event without its function
const oneMissing: Handlers<LotEvents> = { onParking: () => {} }
