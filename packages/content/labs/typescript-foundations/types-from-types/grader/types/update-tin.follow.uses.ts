import { updateTin, type Tin } from '../src/catalogue.ts'

const keemun: Tin = { id: 'T-7', blend: 'Morning Keemun', size: 250, pence: 990, stock: 3, origin: 'Anhui' }

// Tin has an origin now, so the changes may hold one
const moved: Tin = updateTin(keemun, { origin: 'Fujian' })
// Tin comes in 500 g now, so the changes may hold that size
const bigger: Tin = updateTin(keemun, { size: 500 })
