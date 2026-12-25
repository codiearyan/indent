import { shorten } from '../src/signs.ts'

// A title alone gives a text for the usual sign
const usual: string = shorten('Comets for early risers')
// A title and a width give a text too
const narrow: string = shorten('Comets for early risers', 13)
