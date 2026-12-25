import { countLine, type Sampler, type TinLine } from '../src/packing.ts'

// A line of tins gives a number of tins
const tins: number = countLine({ blend: 'Frost Sencha', tins: 5 })
// A line of sampler boxes gives a number of tins
const boxes: number = countLine({ samples: ['Ember Oolong', 'Hearth Assam'], boxes: 4 })
// A line that may be either gives a number of tins
declare const either: TinLine | Sampler
const count: number = countLine(either)
