import { updateTin, type Tin } from '../src/catalogue.ts'

const keemun: Tin = { id: 'T-7', blend: 'Morning Keemun', size: 250, pence: 990, stock: 3 }

// One change is enough
const counted: Tin = updateTin(keemun, { stock: 7 })
// Several changes at once are fine
const renamed: Tin = updateTin(keemun, { blend: 'Evening Keemun', size: 125, pence: 640 })
// No changes at all are fine too
const same: Tin = updateTin(keemun, {})
