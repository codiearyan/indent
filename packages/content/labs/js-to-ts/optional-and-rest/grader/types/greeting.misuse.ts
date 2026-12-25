import { greeting } from '../src/signs.ts'

// @ts-expect-error: a greeting needs a name
greeting()
// @ts-expect-error: a title is text, not true or false
greeting('Ivo Marsh', true)
// @ts-expect-error: the answer is text, so it is not a number
const asNumber: number = greeting('Ivo Marsh')
