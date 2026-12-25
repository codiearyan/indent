import { shelfText } from '../src/packing.ts'

// A shelf that is counted gives a label
const counted: string = shelfText('Smoky Lapsang', 7)
// A shelf that is not counted yet gives a label
const notYet: string = shelfText('Smoky Lapsang', null)
