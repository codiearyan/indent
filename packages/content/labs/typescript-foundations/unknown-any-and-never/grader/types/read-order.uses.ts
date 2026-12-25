import { readOrder, type CafeOrder } from '../src/cafe.ts'

// A value nobody knows anything about gives an order or null
declare const sent: unknown
const order: CafeOrder | null = readOrder(sent)
// Whatever a till may send can be passed in
const fromText = readOrder('two tins please')
const fromNumber = readOrder(42)
const fromNull = readOrder(null)
const fromObject = readOrder({ blend: 'Hearth Assam', tins: 4 })
// After a test for null, the order can be read
if (fromObject !== null) {
  const blend: string = fromObject.blend
  const tins: number = fromObject.tins
}
