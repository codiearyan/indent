import { countLine } from '../src/packing.ts'

// @ts-expect-error: a line of tins without its number is refused
countLine({ blend: 'Frost Sencha' })
// @ts-expect-error: samplers without the number of boxes are refused
countLine({ samples: ['Ember Oolong'] })
// @ts-expect-error: an empty object is neither kind of line
countLine({})
// @ts-expect-error: a count is a number, so it is not text
const asText: string = countLine({ blend: 'Frost Sencha', tins: 5 })
