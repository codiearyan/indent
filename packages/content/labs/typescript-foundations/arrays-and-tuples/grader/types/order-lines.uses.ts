import { orderLines } from '../src/picking.ts'

// A list of pairs gives a list of labels
const labels: string[] = orderLines([['Smoky Lapsang', 4], ['Frost Sencha', 1]])
// An order with no lines gives a list too
const none: string[] = orderLines([])
// Pairs made somewhere else are fine
const order: [string, number][] = [['Morning Keemun', 3]]
const fromOrder: string[] = orderLines(order)
