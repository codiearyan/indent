import { bestPrice } from '../src/offers.ts'

// A price and a list of rules give a price
const best: number = bestPrice(2000, [(pence) => pence - 200, (pence) => pence * 0.95])
// The list may be empty
const plain: number = bestPrice(2000, [])
