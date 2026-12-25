import { tidyRef } from '../src/packing.ts'

// @ts-expect-error: true or false is not a ref
tidyRef(true)
// @ts-expect-error: a missing ref is refused
tidyRef(null)
// @ts-expect-error: a tidy ref is text, so it is not a number
const asNumber: number = tidyRef(51)
