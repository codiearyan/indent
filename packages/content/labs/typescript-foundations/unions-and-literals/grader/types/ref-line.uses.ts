import { refLine } from '../src/delivery.ts'

// A list may hold only old refs, which are numbers
const old: string = refLine([880, 1043])
// A list may hold only new refs, which are text
const recent: string = refLine(['OK-2210'])
// A list may hold refs of both kinds
const refs: (string | number)[] = ['OK-2210', 1043]
const both: string = refLine(refs)
