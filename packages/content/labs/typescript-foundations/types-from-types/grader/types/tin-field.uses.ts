import { cell, type Tin, type TinField } from '../src/catalogue.ts'

const keemun: Tin = { id: 'T-7', blend: 'Morning Keemun', size: 250, pence: 990, stock: 3 }

// Every property name of a tin is a TinField
const names: TinField[] = ['id', 'blend', 'size', 'pence', 'stock']
// A property that is text comes back as text
const blend: string = cell(keemun, 'blend')
// A property that is a number comes back as text too
const stock: string = cell(keemun, 'stock')
