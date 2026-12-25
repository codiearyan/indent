import { bestPrice } from '../src/offers.ts'

// @ts-expect-error: a rule that gives back text is refused
bestPrice(2000, [(pence) => `${pence}p`])
// @ts-expect-error: bestPrice takes a list of rules, not one rule
bestPrice(2000, (pence: number) => pence - 50)
// @ts-expect-error: a list of prices is not a list of rules
bestPrice(2000, [1800, 1900])
// @ts-expect-error: the best price is a number, so it is not text
const asText: string = bestPrice(2000, [])
