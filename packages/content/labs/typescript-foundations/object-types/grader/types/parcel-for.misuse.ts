import { parcelFor } from '../src/orders.ts'

// @ts-expect-error: one line on its own, not in a list
parcelFor('OK-1090', { tins: 4, gramsPerTin: 250 })
// @ts-expect-error: a line without its grams per tin
parcelFor('OK-1090', [{ tins: 4 }])
// @ts-expect-error: an order id written as a number
parcelFor(1090, [])
// @ts-expect-error: a property that a parcel does not have
parcelFor('OK-1090', []).colour
// @ts-expect-error: heavy is true or false, so it is not text
const asText: string = parcelFor('OK-1090', []).heavy
