import { parcelFor } from '../src/orders.ts'

const parcel = parcelFor('OK-1090', [{ tins: 4, gramsPerTin: 250 }])
// The order id is text
const orderId: string = parcel.orderId
// The grams are a number
const grams: number = parcel.grams
// Heavy is true or false
const heavy: boolean = parcel.heavy
// An order with no lines gives a parcel too
parcelFor('OK-1091', [])
