import { zoneFee, type Zone } from '../src/delivery.ts'

// @ts-expect-error: 'Local' with a capital is not one of the three zones
zoneFee('Local', 640)
// @ts-expect-error: a zone the courier does not know is refused
const moon: Zone = 'moon'
const typed: string = 'local'
// @ts-expect-error: a value that may be any text is too wide to be a Zone
zoneFee(typed, 640)
// @ts-expect-error: grams written as text are refused
zoneFee('local', '640')
