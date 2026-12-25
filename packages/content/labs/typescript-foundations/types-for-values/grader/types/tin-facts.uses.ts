import { blend, caffeineFree, grams, pence } from '../src/order-form.ts'

// The blend is text, and may be any blend
const name: string = blend
const other: typeof blend = 'Morning Keemun'
// The grams and the pence are numbers, and may be any number
const weight: number = grams
const heavier: typeof grams = 250
const price: number = pence
const dearer: typeof pence = 1290
// Caffeine free is true or false
const free: boolean = caffeineFree
const notFree: typeof caffeineFree = false
