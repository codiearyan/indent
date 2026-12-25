import { valueOr, type Result } from '../src/results.ts'

declare const seats: Result<number>
declare const name: Result<string>
declare const night: Result<{ stars: number }>

// A number comes out of a result of a number
const left: number = valueOr(seats, 0)
// Text comes out of a result of text
const who: string = valueOr(name, 'nobody')
// An object comes out of a result of an object
const stars: number = valueOr(night, { stars: 0 }).stars
