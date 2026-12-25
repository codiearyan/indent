import { greeting } from '../src/signs.ts'

// A name alone gives a greeting
const plain: string = greeting('Ivo Marsh')
// A name and a title give a greeting
const titled: string = greeting('Ivo Marsh', 'Captain')
