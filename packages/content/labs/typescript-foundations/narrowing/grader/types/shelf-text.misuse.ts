import { shelfText } from '../src/packing.ts'

// @ts-expect-error: a count written as text is refused
shelfText('Smoky Lapsang', '7')
// @ts-expect-error: a call must say something about the count, null when there is none
shelfText('Smoky Lapsang')
// @ts-expect-error: a label needs the blend as text
shelfText(null, 7)
// @ts-expect-error: a shelf label is text, so it is not a number
const asNumber: number = shelfText('Smoky Lapsang', 7)
