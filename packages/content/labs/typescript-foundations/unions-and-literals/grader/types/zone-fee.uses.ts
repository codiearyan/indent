import { zoneFee, type Zone } from '../src/delivery.ts'

// Each of the three words is a Zone
const near: Zone = 'local'
const far: Zone = 'national'
const abroad: Zone = 'europe'
// Any Zone and a number of grams give a fee
const zones: Zone[] = [near, far, abroad]
const fee: number = zoneFee(zones[0], 640)
