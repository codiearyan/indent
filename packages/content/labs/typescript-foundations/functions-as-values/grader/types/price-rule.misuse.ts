import { applyRules, type PriceRule } from '../src/offers.ts'

// @ts-expect-error: a function that gives back text is not a PriceRule
const asText: PriceRule = (pence) => `${pence}p`
// @ts-expect-error: a function that wants text is not a PriceRule
const fromText: PriceRule = (pence: string) => 0
// @ts-expect-error: a number is not a PriceRule
const notCalled: PriceRule = 50
// @ts-expect-error: applyRules refuses a rule that gives back text
applyRules(2000, [(pence) => `${pence}p`])
// @ts-expect-error: applyRules takes a list of rules, not one rule
applyRules(2000, (pence: number) => pence - 50)
// @ts-expect-error: a price written as text is refused
applyRules('2000', [])
// @ts-expect-error: a price is a number, so it is not text
const priceText: string = applyRules(2000, [])
