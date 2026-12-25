import { tinsFrom } from '../src/cafe.ts'

// A value nobody knows anything about gives a number of tins
declare const sent: unknown
const tins: number = tinsFrom(sent)
// Whatever a till may send can be passed in
const asNumber: number = tinsFrom(5)
const asText: number = tinsFrom('5')
const asNull: number = tinsFrom(null)
const missing: number = tinsFrom(undefined)
const asList: number = tinsFrom([5])
const asObject: number = tinsFrom({ tins: 5 })
