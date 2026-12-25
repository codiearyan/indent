import { shorten } from '../src/signs.ts'

// @ts-expect-error: a sign needs a title
shorten()
// @ts-expect-error: a width written as text is refused
shorten('Saturn', '6')
// @ts-expect-error: the answer is text, so it is not a number
const asNumber: number = shorten('Saturn')
