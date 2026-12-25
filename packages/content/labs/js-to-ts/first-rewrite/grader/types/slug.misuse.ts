import { slugify } from '../src/text.ts'

// @ts-expect-error: a title is text, not a number
slugify(2027)
// @ts-expect-error: a title is text, not a list of words
slugify(['late', 'show'])
// @ts-expect-error: the address is one text, not a list of words
const words: string[] = slugify('Late show')
