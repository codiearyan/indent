import { refLine } from '../src/delivery.ts'

// @ts-expect-error: true or false is not a ref
refLine(['OK-2210', true])
// @ts-expect-error: refLine takes a list, so a ref on its own is refused
refLine(880)
// @ts-expect-error: a line of refs is text, so it is not a number
const asNumber: number = refLine([880])
