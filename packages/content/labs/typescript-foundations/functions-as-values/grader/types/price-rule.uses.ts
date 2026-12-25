import { applyRules, type PriceRule } from '../src/offers.ts'

// A function from pence to pence is a PriceRule, and its parameter gets its type from the name
const wrapping: PriceRule = (pence) => pence + 150
// applyRules takes a list of rules and gives a price
const price: number = applyRules(2000, [wrapping, (pence) => pence * 2])
// The list may be empty
const plain: number = applyRules(2000, [])
