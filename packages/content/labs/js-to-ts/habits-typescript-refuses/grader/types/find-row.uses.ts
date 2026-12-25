import { findRow, rowSign } from '../src/habits.ts'

// A list of names and a name give a number or undefined
const row: number | undefined = findRow(['Mina Roe'], 'Mina Roe')
// The sign is always text
const sign: string = rowSign(['Mina Roe'], 'Olu Bright')
