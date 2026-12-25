import { firstOf } from '../src/lists.ts'

// The first of a list of text is text, or undefined
const blend: string | undefined = firstOf(['Smoky Lapsang', 'Morning Keemun'])
// The first of a list of numbers is a number, or undefined
const grams: number | undefined = firstOf([500, 100])
// The first of a list of orders still has its tins
const tins: number | undefined = firstOf([{ id: 'OK-3001', tins: 2 }])?.tins
