import { tidyRef } from '../src/packing.ts'

// A ref that is a number gives a label as text
const old: string = tidyRef(51)
// A ref that is text gives a label as text
const recent: string = tidyRef(' ok-2210 ')
// A ref of a kind nobody knows yet gives a label
declare const either: string | number
const label: string = tidyRef(either)
