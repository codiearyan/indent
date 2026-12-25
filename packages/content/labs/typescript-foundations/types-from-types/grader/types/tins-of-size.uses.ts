import { tinsOfSize, type Size, type Tin } from '../src/catalogue.ts'

const tins: Tin[] = []

// Every size a tin can have is a Size
const sizes: Size[] = [50, 125, 250]
// A list of tins and a size give a list of tins
const found: Tin[] = tinsOfSize(tins, 250)
